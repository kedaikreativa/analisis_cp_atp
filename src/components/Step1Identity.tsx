import React, { useState } from 'react';
import { Identity, AppState, ElementCP } from '../types';
import { Sparkles, Loader2, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: Identity;
  onChange: (data: Identity) => void;
  onAiSuccess: (data: any) => void;
}

export function Step1Identity({ data, onChange, onAiSuccess }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize elementCPs if it doesn't exist for backward compatibility
  const elementCPs = data.elementCPs || (data.cpText ? [{ id: crypto.randomUUID(), element: data.element || '', cpText: data.cpText }] : [{ id: crypto.randomUUID(), element: '', cpText: '' }]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  const handleElementCPChange = (id: string, field: keyof ElementCP, value: string) => {
    const newElementCPs = elementCPs.map(ecp => 
      ecp.id === id ? { ...ecp, [field]: value } : ecp
    );
    onChange({ ...data, elementCPs: newElementCPs });
  };

  const addElementCP = () => {
    onChange({ 
      ...data, 
      elementCPs: [...elementCPs, { id: crypto.randomUUID(), element: '', cpText: '' }] 
    });
  };

  const removeElementCP = (id: string) => {
    if (elementCPs.length > 1) {
      onChange({ 
        ...data, 
        elementCPs: elementCPs.filter(ecp => ecp.id !== id) 
      });
    }
  };

  const handleAiAnalysis = async () => {
    // Check if at least one CP has text
    if (!elementCPs.some(ecp => ecp.cpText.trim())) {
      setError("Salinan Capaian Pembelajaran (CP) harus diisi minimal satu.");
      return;
    }
    
    setError(null);
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/analyze-cp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // fallback to first element for legacy
          cpText: elementCPs[0].cpText,
          elementCPs: elementCPs,
          phase: data.phase,
          grade: data.grade,
          subject: data.subject
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Terjadi kesalahan saat memproses data');
      }
      
      onAiSuccess(result);
    } catch (err: any) {
      setError(err.message || 'Gagal terhubung ke AI');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">1. Identitas & Capaian Pembelajaran</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Sekolah</label>
          <input
            type="text"
            name="schoolName"
            value={data.schoolName}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Misal: SDN 1 Merdeka"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fase</label>
          <select
            name="phase"
            value={data.phase}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Pilih Fase</option>
            <option value="Fondasi (PAUD)">Fondasi (PAUD)</option>
            <option value="A (SD Kelas 1-2)">A (SD Kelas 1-2)</option>
            <option value="B (SD Kelas 3-4)">B (SD Kelas 3-4)</option>
            <option value="C (SD Kelas 5-6)">C (SD Kelas 5-6)</option>
            <option value="D (SMP)">D (SMP Kelas 7-9)</option>
            <option value="E (SMA/SMK Kelas 10)">E (SMA/SMK Kelas 10)</option>
            <option value="F (SMA/SMK Kelas 11-12)">F (SMA/SMK Kelas 11-12)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
          <input
            type="text"
            name="grade"
            value={data.grade}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Misal: 1 / 2 / 7"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mata Pelajaran</label>
          <input
            type="text"
            name="subject"
            value={data.subject}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Misal: Bahasa Indonesia"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
          <select
            name="semester"
            value={data.semester}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Pilih Semester</option>
            <option value="Ganjil">Ganjil</option>
            <option value="Genap">Genap</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-2 flex items-start">
          <div className="text-blue-500 mr-2 mt-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
          </div>
          <p className="text-xs text-blue-800">
            Anda dapat merujuk pada Capaian Pembelajaran (CP) resmi Kemdikbud di tautan berikut:{' '}
            <a href="https://drive.google.com/file/d/1l0XlR3Xleq1puTWJkdDBEygLBlutpner/view?usp=sharing" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-blue-600">
              Referensi Penerapan Capaian Pembelajaran (Bisa Didownload)
            </a>
          </p>
        </div>
        
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">Elemen dan Capaian Pembelajaran (CP)</label>
          <button 
            onClick={addElementCP}
            className="text-xs flex items-center text-blue-600 hover:text-blue-800 font-medium"
          >
            <Plus className="w-3 h-3 mr-1" /> Tambah Elemen
          </button>
        </div>
        
        {elementCPs.map((ecp, index) => (
          <div key={ecp.id} className="p-4 border border-gray-200 rounded-md bg-white shadow-sm relative">
            {elementCPs.length > 1 && (
              <button 
                onClick={() => removeElementCP(ecp.id)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                title="Hapus Elemen"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">Elemen {index + 1}</label>
              <input
                type="text"
                value={ecp.element}
                onChange={(e) => handleElementCPChange(ecp.id, 'element', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                placeholder="Misal: Membaca dan Memirsa"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Salinan CP</label>
              <textarea
                value={ecp.cpText}
                onChange={(e) => handleElementCPChange(ecp.id, 'cpText', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                placeholder="Peserta didik mampu memahami..."
              />
            </div>
          </div>
        ))}
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm border border-red-200">
            {error}
          </div>
        )}

        <button
          onClick={handleAiAnalysis}
          disabled={isLoading}
          className="w-full md:w-auto flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Memproses AI (Harap Tunggu)...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Analisis CP Otomatis dengan Gemini AI
            </>
          )}
        </button>
      </div>
    </div>
  );
}
