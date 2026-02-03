'use client';

import { useState } from 'react';
import { Printer, Plus, Trash2, Copy, Settings } from 'lucide-react';

interface LabelItem {
    id: string;
    text: string;
    copies: number;
}

export default function CetakLabelPage() {
    const [labels, setLabels] = useState<LabelItem[]>([
        { id: '1', text: 'NARASUMBER', copies: 2 },
        { id: '2', text: 'MODERATOR', copies: 1 },
        { id: '3', text: 'PANITIA', copies: 4 },
    ]);
    const [borderColor, setBorderColor] = useState('#4a7c59');
    const [fontSize, setFontSize] = useState(18);
    const [showSettings, setShowSettings] = useState(false);

    const generateId = () => Math.random().toString(36).substr(2, 9);

    const addLabel = () => {
        setLabels([...labels, { id: generateId(), text: '', copies: 1 }]);
    };

    const updateLabel = (id: string, field: keyof LabelItem, value: string | number) => {
        setLabels(labels.map(l => l.id === id ? { ...l, [field]: value } : l));
    };

    const removeLabel = (id: string) => {
        setLabels(labels.filter(l => l.id !== id));
    };

    const duplicateLabel = (id: string) => {
        const label = labels.find(l => l.id === id);
        if (label) {
            setLabels([...labels, { ...label, id: generateId() }]);
        }
    };

    // Generate all labels based on copies
    const generateAllLabels = () => {
        const allLabels: string[] = [];
        labels.forEach(label => {
            for (let i = 0; i < label.copies; i++) {
                allLabels.push(label.text);
            }
        });
        return allLabels;
    };

    const handlePrint = () => {
        const allLabels = generateAllLabels();

        // F4 size: 216mm x 330mm (portrait)
        // Label size: 25mm x 65mm
        // With margins and gutters, we can fit approximately 3 x 12 = 36 labels per page

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Cetak Label</title>
    <style>
        @page { 
            size: 330mm 216mm; /* F4 Landscape */
            margin: 5mm;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: Arial, sans-serif;
            background: white;
            width: 330mm;
            height: 216mm;
        }
        .label-grid {
            display: grid;
            grid-template-columns: repeat(1, 255mm); /* 25.5cm per label */
            grid-auto-rows: 65mm; /* 6.5cm height */
            gap: 0;
            justify-content: center;
            padding: 5mm;
        }
        .label-wrapper {
            width: 255mm;  /* 25.5 cm */
            height: 65mm;  /* 6.5 cm */
            position: relative;
        }
        /* Cutting guides */
        .label-wrapper::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            border: 0.5pt dashed #aaa;
        }
        .label-card {
            width: calc(255mm - 8mm);
            height: calc(65mm - 8mm);
            margin: 4mm;
            border: 4pt solid ${borderColor};
            border-radius: 6pt;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(180deg, #ffffff 0%, #f8f8f8 100%);
            position: relative;
            box-shadow: 0 2pt 4pt rgba(0,0,0,0.1);
        }
        .label-card::before {
            content: '';
            position: absolute;
            top: 4pt;
            left: 4pt;
            right: 4pt;
            bottom: 4pt;
            border: 1.5pt solid ${borderColor};
            border-radius: 4pt;
        }
        .label-text {
            font-size: ${fontSize + 24}pt;
            font-weight: bold;
            color: #1a1a1a;
            text-transform: uppercase;
            letter-spacing: 4pt;
            text-align: center;
            padding: 0 15mm;
            position: relative;
            z-index: 1;
            text-shadow: 0 1pt 0 rgba(255,255,255,0.8);
        }
        /* Corner marks for cutting */
        .corner-mark {
            position: absolute;
            width: 5mm;
            height: 5mm;
        }
        .corner-mark.top-left { top: -2mm; left: -2mm; border-top: 0.5pt solid #333; border-left: 0.5pt solid #333; }
        .corner-mark.top-right { top: -2mm; right: -2mm; border-top: 0.5pt solid #333; border-right: 0.5pt solid #333; }
        .corner-mark.bottom-left { bottom: -2mm; left: -2mm; border-bottom: 0.5pt solid #333; border-left: 0.5pt solid #333; }
        .corner-mark.bottom-right { bottom: -2mm; right: -2mm; border-bottom: 0.5pt solid #333; border-right: 0.5pt solid #333; }
        
        @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
    </style>
</head>
<body>
    <div class="label-grid">
        ${allLabels.map(text => `
            <div class="label-wrapper">
                <div class="corner-mark top-left"></div>
                <div class="corner-mark top-right"></div>
                <div class="corner-mark bottom-left"></div>
                <div class="corner-mark bottom-right"></div>
                <div class="label-card">
                    <span class="label-text">${text}</span>
                </div>
            </div>
        `).join('')}
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=800,height=1000');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    const totalLabels = labels.reduce((sum, l) => sum + l.copies, 0);

    return (
        <div className="container">
            <div className="page-header">
                <h1 className="page-title">
                    <Printer size={28} />
                    Cetak Label / Name Tag
                </h1>
                <p className="page-subtitle">
                    Buat dan cetak label/name tag meja dengan ukuran 25,5 cm × 6,5 cm di kertas F4 Landscape
                </p>
            </div>

            {/* Info Box */}
            <div className="info-box" style={{ marginBottom: '1.5rem' }}>
                <p>
                    <strong>Ukuran Label:</strong> 25,5 cm × 6,5 cm |
                    <strong> Kertas:</strong> F4 Landscape (33 cm × 21,6 cm) |
                    <strong> Kapasitas:</strong> 3 label per halaman |
                    <strong> Total Label:</strong> {totalLabels}
                </p>
            </div>

            {/* Settings Toggle */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Settings size={20} /> Pengaturan Label
                    </h3>
                    <button
                        className="btn"
                        onClick={() => setShowSettings(!showSettings)}
                    >
                        {showSettings ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                </div>

                {showSettings && (
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <label>Warna Border:</label>
                            <input
                                type="color"
                                value={borderColor}
                                onChange={(e) => setBorderColor(e.target.value)}
                                style={{ width: '50px', height: '35px', cursor: 'pointer' }}
                            />
                            <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{borderColor}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <label>Ukuran Font:</label>
                            <input
                                type="range"
                                min="12"
                                max="30"
                                value={fontSize}
                                onChange={(e) => setFontSize(parseInt(e.target.value))}
                                style={{ width: '120px' }}
                            />
                            <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{fontSize}pt</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Label List */}
            <div className="card">
                <h2 className="card-title">
                    Daftar Label
                </h2>

                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '50px' }}>No</th>
                            <th>Teks Label</th>
                            <th style={{ width: '120px' }}>Jumlah</th>
                            <th style={{ width: '150px' }}>Preview</th>
                            <th style={{ width: '100px' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {labels.map((label, idx) => (
                            <tr key={label.id}>
                                <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                                <td>
                                    <input
                                        type="text"
                                        value={label.text}
                                        onChange={(e) => updateLabel(label.id, 'text', e.target.value)}
                                        placeholder="Masukkan teks label..."
                                        style={{ width: '100%', padding: '8px', fontSize: '1rem' }}
                                    />
                                </td>
                                <td>
                                    <input
                                        type="number"
                                        min="1"
                                        max="50"
                                        value={label.copies}
                                        onChange={(e) => updateLabel(label.id, 'copies', parseInt(e.target.value) || 1)}
                                        style={{ width: '100%', padding: '8px', textAlign: 'center' }}
                                    />
                                </td>
                                <td>
                                    <div style={{
                                        width: '130px',
                                        height: '50px',
                                        border: `2px solid ${borderColor}`,
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.7rem',
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                        background: 'white',
                                        position: 'relative'
                                    }}>
                                        <div style={{
                                            position: 'absolute',
                                            top: '2px',
                                            left: '2px',
                                            right: '2px',
                                            bottom: '2px',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '2px'
                                        }} />
                                        <span style={{ position: 'relative', zIndex: 1 }}>{label.text || 'LABEL'}</span>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                                        <button
                                            onClick={() => duplicateLabel(label.id)}
                                            title="Duplikat"
                                            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '4px' }}
                                        >
                                            <Copy size={18} />
                                        </button>
                                        <button
                                            onClick={() => removeLabel(label.id)}
                                            title="Hapus"
                                            style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Action Buttons */}
                <div className="btn-group" style={{ marginTop: '1.5rem' }}>
                    <button className="btn btn-primary" onClick={addLabel}>
                        <Plus size={20} /> Tambah Label
                    </button>
                    <button
                        className="btn btn-warning"
                        onClick={handlePrint}
                        disabled={totalLabels === 0}
                    >
                        <Printer size={20} /> Cetak ({totalLabels} label)
                    </button>
                </div>
            </div>

            {/* Preview Section */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Preview Layout (Skala Kecil)</h3>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    padding: '1rem',
                    background: '#f5f5f5',
                    borderRadius: '8px',
                    border: '2px dashed #ccc'
                }}>
                    {generateAllLabels().slice(0, 6).map((text, idx) => (
                        <div key={idx} style={{
                            width: '100%',
                            maxWidth: '400px',
                            height: '60px',
                            border: `2px solid ${borderColor}`,
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            background: 'white',
                            position: 'relative'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '3px',
                                left: '3px',
                                right: '3px',
                                bottom: '3px',
                                border: `1px solid ${borderColor}`,
                                borderRadius: '2px'
                            }} />
                            <span style={{ position: 'relative', zIndex: 1 }}>{text}</span>
                        </div>
                    ))}
                    {totalLabels > 6 && (
                        <div style={{
                            width: '100%',
                            maxWidth: '400px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.9rem',
                            color: 'var(--muted)'
                        }}>
                            +{totalLabels - 6} lainnya...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
