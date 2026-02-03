'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import {
    Siswa, FormIdentitas, DataFormatif, DataSumatif,
    createSiswa, createDataFormatif, createDataSumatif,
    generateId
} from '@/lib/utils';

const STORAGE_KEY = 'daftar-nilai-data';

// Daftar mata pelajaran SD (tanpa PAI dan PJOK)
export const DAFTAR_MAPEL = [
    'Bahasa Indonesia',
    'Matematika',
    'IPAS',
    'PPKn',
    'Seni Budaya',
    'Bahasa Inggris',
    'Bahasa Jawa'
];

interface MapelData {
    dataFormatif: DataFormatif[];
    dataSumatif: DataSumatif[];
    jumlahLM: number;
    jumlahTP: number;
    kktp?: number; // KKTP khusus untuk mapel ini (optional, fallback ke global jika tidak ada)
}

interface SavedData {
    identitas: FormIdentitas;
    siswaList: Siswa[];
    dataFormatif: DataFormatif[];
    dataSumatif: DataSumatif[];
    dataPerMapel: { [mapel: string]: MapelData };
    savedAt: string;
}

interface NilaiContextType {
    identitas: FormIdentitas;
    setIdentitas: (identitas: FormIdentitas) => void;
    siswaList: Siswa[];
    setSiswaList: (siswa: Siswa[]) => void;
    dataFormatif: DataFormatif[];
    setDataFormatif: (data: DataFormatif[]) => void;
    dataSumatif: DataSumatif[];
    setDataSumatif: (data: DataSumatif[]) => void;
    addSiswa: () => void;
    removeSiswa: (id: string) => void;
    saveData: () => void;
    clearData: () => void;
    lastSaved: string | null;
    isLoaded: boolean;
    selectedMapel: string;
    setSelectedMapel: (mapel: string) => void;
    switchMapel: (mapel: string) => void;
    dataPerMapel: { [mapel: string]: MapelData };
    getAllMapelData: () => { [mapel: string]: { formatif: DataFormatif[], sumatif: DataSumatif[], jumlahLM: number, jumlahTP: number, kktp?: number } };
    getKKTPForMapel: (mapel: string) => number;
    setKKTPForMapel: (mapel: string, kktp: number) => void;
    hideAI: boolean;
    toggleHideAI: () => void;
}

const NilaiContext = createContext<NilaiContextType | null>(null);

export function useNilai() {
    const context = useContext(NilaiContext);
    if (!context) {
        throw new Error('useNilai must be used within NilaiProvider');
    }
    return context;
}

const defaultIdentitas: FormIdentitas = {
    namaSekolah: '',
    alamatSekolah: '',
    npsn: '',
    kelas: '',
    fase: 'A',
    mataPelajaran: DAFTAR_MAPEL[0],
    semester: 'Ganjil',
    tahunAjaran: '2025/2026',
    namaGuru: '',
    nipGuru: '',
    namaKepsek: '',
    nipKepsek: '',
    kktp: 70,
    jumlahLM: 4,
    jumlahTP: 6,
    tanggal: new Date().toISOString().split('T')[0]
};

export function NilaiProvider({ children }: { children: ReactNode }) {
    const [identitas, setIdentitas] = useState<FormIdentitas>(defaultIdentitas);
    const [siswaList, setSiswaList] = useState<Siswa[]>([]);
    const [dataFormatif, setDataFormatif] = useState<DataFormatif[]>([]);
    const [dataSumatif, setDataSumatif] = useState<DataSumatif[]>([]);
    const [dataPerMapel, setDataPerMapel] = useState<{ [mapel: string]: MapelData }>({});
    const [selectedMapel, setSelectedMapel] = useState<string>(DAFTAR_MAPEL[0]);
    const [lastSaved, setLastSaved] = useState<string | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [hideAI, setHideAI] = useState(false);

    // Load hideAI preference from localStorage
    useEffect(() => {
        const savedHideAI = localStorage.getItem('hideAI');
        if (savedHideAI) {
            setHideAI(savedHideAI === 'true');
        }
    }, []);

    const toggleHideAI = () => {
        const newValue = !hideAI;
        setHideAI(newValue);
        localStorage.setItem('hideAI', String(newValue));
    };

    // Load data from localStorage on mount
    useEffect(() => {
        try {
            const savedDataStr = localStorage.getItem(STORAGE_KEY);

            if (savedDataStr) {
                const savedData: SavedData = JSON.parse(savedDataStr);

                setIdentitas(savedData.identitas);
                setSiswaList(savedData.siswaList);
                setDataFormatif(savedData.dataFormatif);
                setDataSumatif(savedData.dataSumatif);
                setDataPerMapel(savedData.dataPerMapel || {});
                setSelectedMapel(savedData.identitas.mataPelajaran || DAFTAR_MAPEL[0]);
                setLastSaved(savedData.savedAt);
                setIsLoaded(true);
            } else {
                // Initialize with 5 empty students if no saved data
                initializeEmptyData();
            }
        } catch (error) {
            console.error('Error loading data from localStorage:', error);
            initializeEmptyData();
        }
    }, []);

    const initializeEmptyData = () => {
        const initialSiswa: Siswa[] = [];
        const initialFormatif: DataFormatif[] = [];
        const initialSumatif: DataSumatif[] = [];

        for (let i = 0; i < 5; i++) {
            const siswa = createSiswa();
            initialSiswa.push(siswa);
            initialFormatif.push(createDataFormatif(siswa.id, defaultIdentitas.jumlahTP));
            initialSumatif.push(createDataSumatif(siswa.id, defaultIdentitas.jumlahLM));
        }

        setSiswaList(initialSiswa);
        setDataFormatif(initialFormatif);
        setDataSumatif(initialSumatif);
        setIsLoaded(true);
    };

    // Auto-save when data changes (after initial load)
    useEffect(() => {
        if (isLoaded && siswaList.length > 0) {
            const saveTimeout = setTimeout(() => {
                saveData();
            }, 1000); // Debounce 1 second

            return () => clearTimeout(saveTimeout);
        }
    }, [identitas, siswaList, dataFormatif, dataSumatif, isLoaded]);

    // Update formatif data when jumlahTP changes
    useEffect(() => {
        if (dataFormatif.length > 0) {
            setDataFormatif(prev => prev.map(df => {
                const currentLength = df.nilaiTP.length;
                let newNilaiTP = [...df.nilaiTP];

                if (identitas.jumlahTP > currentLength) {
                    newNilaiTP = [...newNilaiTP, ...Array(identitas.jumlahTP - currentLength).fill(0)];
                } else if (identitas.jumlahTP < currentLength) {
                    newNilaiTP = newNilaiTP.slice(0, identitas.jumlahTP);
                }

                return { ...df, nilaiTP: newNilaiTP };
            }));
        }
    }, [identitas.jumlahTP]);

    // Update sumatif data when jumlahLM changes
    useEffect(() => {
        if (dataSumatif.length > 0) {
            setDataSumatif(prev => prev.map(ds => {
                const currentLength = ds.nilaiSLM.length;
                let newNilaiSLM = [...ds.nilaiSLM];

                if (identitas.jumlahLM > currentLength) {
                    newNilaiSLM = [...newNilaiSLM, ...Array(identitas.jumlahLM - currentLength).fill(0)];
                } else if (identitas.jumlahLM < currentLength) {
                    newNilaiSLM = newNilaiSLM.slice(0, identitas.jumlahLM);
                }

                return { ...ds, nilaiSLM: newNilaiSLM };
            }));
        }
    }, [identitas.jumlahLM]);

    const saveData = () => {
        try {
            // Save current mapel data first (including LM/TP and KKTP)
            const currentMapelData = { ...dataPerMapel };
            currentMapelData[selectedMapel] = {
                dataFormatif: [...dataFormatif],
                dataSumatif: [...dataSumatif],
                jumlahLM: identitas.jumlahLM,
                jumlahTP: identitas.jumlahTP,
                kktp: dataPerMapel[selectedMapel]?.kktp // Preserve KKTP khusus mapel jika ada
            };

            const dataToSave: SavedData = {
                identitas,
                siswaList,
                dataFormatif,
                dataSumatif,
                dataPerMapel: currentMapelData,
                savedAt: new Date().toISOString()
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
            setLastSaved(dataToSave.savedAt);
            setDataPerMapel(currentMapelData);
        } catch (error) {
            console.error('Error saving data:', error);
        }
    };

    // Switch between subjects - save current and load new
    const switchMapel = (newMapel: string) => {
        if (newMapel === selectedMapel) return;

        // Save current mapel data including LM/TP counts and KKTP
        const updatedDataPerMapel = { ...dataPerMapel };
        updatedDataPerMapel[selectedMapel] = {
            dataFormatif: [...dataFormatif],
            dataSumatif: [...dataSumatif],
            jumlahLM: identitas.jumlahLM,
            jumlahTP: identitas.jumlahTP,
            kktp: dataPerMapel[selectedMapel]?.kktp // Preserve KKTP khusus mapel jika ada
        };

        // Load new mapel data or initialize empty
        if (updatedDataPerMapel[newMapel]) {
            const mapelData = updatedDataPerMapel[newMapel];
            setDataFormatif(mapelData.dataFormatif);
            setDataSumatif(mapelData.dataSumatif);
            // Restore LM/TP counts for this mapel
            setIdentitas(prev => ({
                ...prev,
                mataPelajaran: newMapel,
                jumlahLM: mapelData.jumlahLM || prev.jumlahLM,
                jumlahTP: mapelData.jumlahTP || prev.jumlahTP
            }));
        } else {
            // Initialize empty data for new mapel with default LM/TP
            const defaultLM = 4;
            const defaultTP = 6;
            const newFormatif = siswaList.map(s => createDataFormatif(s.id, defaultTP));
            const newSumatif = siswaList.map(s => createDataSumatif(s.id, defaultLM));
            setDataFormatif(newFormatif);
            setDataSumatif(newSumatif);
            updatedDataPerMapel[newMapel] = {
                dataFormatif: newFormatif,
                dataSumatif: newSumatif,
                jumlahLM: defaultLM,
                jumlahTP: defaultTP
            };
            setIdentitas(prev => ({
                ...prev,
                mataPelajaran: newMapel,
                jumlahLM: defaultLM,
                jumlahTP: defaultTP
            }));
        }

        setDataPerMapel(updatedDataPerMapel);
        setSelectedMapel(newMapel);
    };

    // Get all mapel data for print all functionality
    const getAllMapelData = () => {
        const allData: { [mapel: string]: { formatif: DataFormatif[], sumatif: DataSumatif[], jumlahLM: number, jumlahTP: number, kktp?: number } } = {};

        // Include current active mapel
        allData[selectedMapel] = {
            formatif: dataFormatif,
            sumatif: dataSumatif,
            jumlahLM: identitas.jumlahLM,
            jumlahTP: identitas.jumlahTP,
            kktp: identitas.kktp
        };

        // Include saved mapel data
        for (const [mapel, data] of Object.entries(dataPerMapel)) {
            if (mapel !== selectedMapel) {
                allData[mapel] = {
                    formatif: data.dataFormatif,
                    sumatif: data.dataSumatif,
                    jumlahLM: data.jumlahLM,
                    jumlahTP: data.jumlahTP,
                    kktp: data.kktp
                };
            }
        }

        return allData;
    };

    const clearData = () => {
        if (confirm('Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
            localStorage.removeItem(STORAGE_KEY);
            setIdentitas(defaultIdentitas);
            setLastSaved(null);
            setDataPerMapel({});
            setSelectedMapel(DAFTAR_MAPEL[0]);
            initializeEmptyData();
        }
    };

    const addSiswa = () => {
        const newSiswa = createSiswa();
        setSiswaList(prev => [...prev, newSiswa]);
        setDataFormatif(prev => [...prev, createDataFormatif(newSiswa.id, identitas.jumlahTP)]);
        setDataSumatif(prev => [...prev, createDataSumatif(newSiswa.id, identitas.jumlahLM)]);
    };

    const removeSiswa = (id: string) => {
        if (siswaList.length <= 1) return;
        setSiswaList(prev => prev.filter(s => s.id !== id));
        setDataFormatif(prev => prev.filter(df => df.siswaId !== id));
        setDataSumatif(prev => prev.filter(ds => ds.siswaId !== id));
    };

    // Get KKTP untuk mapel tertentu (dengan fallback ke global)
    const getKKTPForMapel = (mapel: string): number => {
        // Jika mapel adalah mapel aktif, cek dataPerMapel-nya
        if (mapel === selectedMapel) {
            return dataPerMapel[selectedMapel]?.kktp ?? identitas.kktp;
        }
        // Jika mapel tersimpan, ambil KKTP-nya
        return dataPerMapel[mapel]?.kktp ?? identitas.kktp;
    };

    // Set KKTP untuk mapel tertentu
    const setKKTPForMapel = (mapel: string, kktp: number) => {
        setDataPerMapel(prev => ({
            ...prev,
            [mapel]: {
                ...(prev[mapel] || {
                    dataFormatif: siswaList.map(s => createDataFormatif(s.id, identitas.jumlahTP)),
                    dataSumatif: siswaList.map(s => createDataSumatif(s.id, identitas.jumlahLM)),
                    jumlahLM: identitas.jumlahLM,
                    jumlahTP: identitas.jumlahTP
                }),
                kktp
            }
        }));
    };

    return (
        <NilaiContext.Provider value={{
            identitas,
            setIdentitas,
            siswaList,
            setSiswaList,
            dataFormatif,
            setDataFormatif,
            dataSumatif,
            setDataSumatif,
            addSiswa,
            removeSiswa,
            saveData,
            clearData,
            lastSaved,
            isLoaded,
            selectedMapel,
            setSelectedMapel,
            switchMapel,
            dataPerMapel,
            getAllMapelData,
            getKKTPForMapel,
            setKKTPForMapel,
            hideAI,
            toggleHideAI
        }}>
            {children}
        </NilaiContext.Provider>
    );
}
