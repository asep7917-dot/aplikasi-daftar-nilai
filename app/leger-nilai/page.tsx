'use client';

import React, { useState } from 'react';
import { FileText, Printer, Wand2, Loader2 } from 'lucide-react';
import { useNilai, DAFTAR_MAPEL } from '@/lib/NilaiContext';
import { hitungNilaiAkhirSumatif, getPredikat, formatTanggal } from '@/lib/utils';
import AppLayout from '@/components/AppLayout';

function LegerNilaiContent() {
    const {
        identitas,
        siswaList,
        getAllMapelData,
        getKKTPForMapel
    } = useNilai();

    const [isGenerating, setIsGenerating] = useState(false);

    const handlePrint = () => window.print();

    // Get all mapel data
    const allMapelData = getAllMapelData();

    // Calculate nilai akhir for each student and each mapel
    const getNilaiMapel = (siswaId: string, mapel: string) => {
        const data = allMapelData[mapel];
        if (!data || !data.sumatif) return { nilai: 0, predikat: '-' };

        const sumatif = data.sumatif.find(s => s.siswaId === siswaId);
        if (!sumatif) return { nilai: 0, predikat: '-' };

        const nilaiAkhir = hitungNilaiAkhirSumatif(sumatif.nilaiSLM, sumatif.nilaiSAS);
        const kktp = getKKTPForMapel(mapel);
        const predikat = getPredikat(nilaiAkhir, kktp);

        return {
            nilai: nilaiAkhir > 0 ? nilaiAkhir : 0,
            predikat: nilaiAkhir > 0 ? predikat : '-'
        };
    };

    // Generate semua nilai dengan AI
    const generateSemuaNilai = async () => {
        alert('Fitur ini akan generate nilai untuk semua mapel. Silakan generate per mapel di halaman Nilai Sumatif.');
    };

    return (
        <div className="page-container">
            {/* Print Header */}
            <div className="print-header">
                <h2>LEGER NILAI RAPOR SISWA</h2>
                <p>TAHUN PELAJARAN {identitas.tahunAjaran} {identitas.semester?.toUpperCase()}</p>
            </div>

            {/* Print Identitas */}
            <div className="print-identitas">
                <table className="info-table">
                    <tbody>
                        <tr>
                            <td><strong>SEKOLAH</strong></td>
                            <td>:</td>
                            <td>{identitas.namaSekolah || '-'}</td>
                            <td style={{ width: '30px' }}></td>
                            <td></td>
                            <td></td>
                            <td></td>
                        </tr>
                        <tr>
                            <td><strong>Kelas</strong></td>
                            <td>:</td>
                            <td>{identitas.kelas || '-'}</td>
                            <td></td>
                            <td></td>
                            <td></td>
                            <td></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="page-header no-print">
                <h1>Leger Nilai</h1>
                <p>Rekapitulasi Nilai Semua Mata Pelajaran dalam Satu Lembar</p>
            </div>

            <div className="card no-print" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                    <button className="btn btn-primary" onClick={handlePrint}>
                        <Printer size={18} />
                        Cetak Leger Nilai
                    </button>
                </div>
            </div>

            <div className="card">
                <h2 className="card-title no-print">
                    <FileText size={20} />
                    Leger Nilai Semua Mata Pelajaran
                </h2>

                <div className="table-container" style={{ overflowX: 'auto' }}>
                    <table className="table leger-table" style={{ fontSize: '0.75rem', minWidth: '1000px' }}>
                        <thead>
                            <tr>
                                <th rowSpan={2} style={{ width: '35px', textAlign: 'center', verticalAlign: 'middle' }}>No</th>
                                <th rowSpan={2} style={{ minWidth: '120px', verticalAlign: 'middle', textAlign: 'left' }}>Nama Siswa</th>
                                {DAFTAR_MAPEL.map(mapel => (
                                    <th key={mapel} colSpan={2} style={{ textAlign: 'center', padding: '4px', fontSize: '0.65rem' }}>
                                        {mapel === 'Bahasa Indonesia' ? 'B.Indo' :
                                            mapel === 'Bahasa Inggris' ? 'B.Ing' :
                                                mapel === 'Bahasa Jawa' ? 'B.Jawa' :
                                                    mapel === 'Seni Budaya' ? 'SenBud' :
                                                        mapel}
                                    </th>
                                ))}
                            </tr>
                            <tr>
                                {DAFTAR_MAPEL.map(mapel => (
                                    <React.Fragment key={`header-${mapel}`}>
                                        <th style={{ textAlign: 'center', fontSize: '0.6rem', padding: '2px', width: '35px' }}>Nilai</th>
                                        <th style={{ textAlign: 'center', fontSize: '0.6rem', padding: '2px', width: '30px' }}>P</th>
                                    </React.Fragment>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {siswaList.map((siswa, index) => (
                                <tr key={siswa.id}>
                                    <td style={{ textAlign: 'center' }}>{index + 1}</td>
                                    <td style={{ fontSize: '0.7rem', textAlign: 'left' }}>{siswa.nama || '-'}</td>
                                    {DAFTAR_MAPEL.map(mapel => {
                                        const { nilai, predikat } = getNilaiMapel(siswa.id, mapel);
                                        const bgColor = predikat === 'T' ? '#22c55e' :
                                            predikat === 'BT' ? '#ef4444' : 'transparent';
                                        return (
                                            <React.Fragment key={`${siswa.id}-${mapel}`}>
                                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                                                    {nilai > 0 ? nilai.toFixed(1) : '-'}
                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    {predikat !== '-' ? (
                                                        <span className="predikat-badge" style={{
                                                            background: bgColor,
                                                            color: 'white',
                                                            padding: '2px 5px',
                                                            borderRadius: '3px',
                                                            fontSize: '0.6rem',
                                                            fontWeight: 'bold'
                                                        }}>
                                                            {predikat}
                                                        </span>
                                                    ) : '-'}
                                                </td>
                                            </React.Fragment>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Keterangan */}
                <div style={{ marginTop: '1.5rem', fontSize: '0.8rem' }} className="print-show">
                    <p><strong>Keterangan:</strong></p>
                    <p>Predikat: T = Tuntas (≥ KKTP) | BT = Belum Tuntas (&lt; KKTP)</p>
                    <p>KKTP = {identitas.kktp}</p>
                </div>

                {/* Footer Tanda Tangan */}
                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }} className="print-show">
                    <div>
                        <p>Mengetahui,</p>
                        <p>Kepala Sekolah</p>
                        <br /><br /><br />
                        <p style={{ textDecoration: 'underline' }}><strong>{identitas.namaKepsek || '.........................'}</strong></p>
                        <p>NIP. {identitas.nipKepsek || '.........................'}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p>{identitas.alamatSekolah}, {formatTanggal(identitas.tanggal)}</p>
                        <p>Guru Kelas,</p>
                        <br /><br /><br />
                        <p style={{ textDecoration: 'underline' }}><strong>{identitas.namaGuru || '.........................'}</strong></p>
                        <p>NIP. {identitas.nipGuru || '.........................'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function LegerNilaiPage() {
    return (
        <AppLayout>
            <LegerNilaiContent />
        </AppLayout>
    );
}
