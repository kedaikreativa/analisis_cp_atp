import React, { useState, useEffect } from 'react';
import { AppState, ATP, TP, KKTP } from './types';
import { Step1Identity } from './components/Step1Identity';
import { Step2TP } from './components/Step2TP';
import { Step3ATP } from './components/Step3ATP';
import { Step4KKTP } from './components/Step4KKTP';
import { Step5Export } from './components/Step5Export';
import { BookOpen, Target, GitMerge, CheckSquare, Printer, Save, ChevronRight, ChevronLeft, CloudOff, RefreshCw } from 'lucide-react';

const STORAGE_KEY = 'kurikulum-merdeka-data';

const initialData: AppState = {
  identity: {
    schoolName: '',
    phase: '',
    grade: '',
    subject: '',
    element: '',
    semester: '',
    cpText: '',
    elementCPs: [{ id: crypto.randomUUID(), element: '', cpText: '' }]
  },
  tps: [],
  atps: [],
  kktps: {}
};

const steps = [
  { id: 1, name: 'Identitas & CP', icon: BookOpen },
  { id: 2, name: 'Perumusan TP', icon: Target },
  { id: 3, name: 'Alur TP', icon: GitMerge },
  { id: 4, name: 'KKTP Rubrik', icon: CheckSquare },
  { id: 5, name: 'Dokumen & Cetak', icon: Printer }
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<AppState>(initialData);
  const [isLoaded, setIsLoaded] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved data', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (!isLoaded) return;
    setSaveStatus('saving');
    
    const timeout = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        setSaveStatus('saved');
      } catch (e) {
        setSaveStatus('error');
      }
    }, 500); // Debounce save

    return () => clearTimeout(timeout);
  }, [data, isLoaded]);

  // Sync TP to ATP when tps change
  useEffect(() => {
    if (!isLoaded) return;
    
    setData(prev => {
      const atpMap = new Map(prev.atps.map(a => [a.id, a]));
      
      const newAtps: ATP[] = prev.tps.map(tp => {
        const existing = atpMap.get(tp.id);
        if (existing) {
          // Keep existing ATP data, but update base TP fields
          const existingAtp = existing as ATP;
          return { ...existingAtp, kko: tp.kko, materi: tp.materi, text: tp.text };
        }
        // New ATP
        return { ...tp, jp: 0, strategi: '', sarpras: '' } as ATP;
      });

      // Keep the current order for existing ones if possible, but map is easy:
      // Actually, mapping over prev.atps to keep order, then append new ones
      const orderedAtps: ATP[] = [];
      prev.atps.forEach(a => {
        const stillExists = newAtps.find(na => na.id === a.id);
        if (stillExists) orderedAtps.push(stillExists);
      });
      newAtps.forEach(na => {
        if (!orderedAtps.find(a => a.id === na.id)) orderedAtps.push(na);
      });

      return { ...prev, atps: orderedAtps };
    });
  }, [data.tps, isLoaded]);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleAiSuccess = (result: any) => {
    if (!result.tps || !Array.isArray(result.tps)) return;
    
    const newTps: TP[] = [];
    const newAtps: ATP[] = [];
    const newKktps: Record<string, import('./types').KKTP> = {};

    result.tps.forEach((item: any) => {
      const id = item.id || crypto.randomUUID();
      
      newTps.push({
        id,
        elemen: item.elemen || '',
        kko: item.kko || '',
        materi: item.materi || '',
        text: item.text || `${item.kko} ${item.materi}`
      });

      newAtps.push({
        id,
        elemen: item.elemen || '',
        kko: item.kko || '',
        materi: item.materi || '',
        text: item.text || `${item.kko} ${item.materi}`,
        jp: item.jp || 0,
        strategi: item.strategi || '',
        sarpras: item.sarpras || ''
      });

      if (item.kktp) {
        newKktps[id] = {
          tpId: id,
          indikator: item.kktp.indikator || [],
          baruBerkembang: item.kktp.baruBerkembang || '',
          layak: item.kktp.layak || '',
          cakap: item.kktp.cakap || '',
          mahir: item.kktp.mahir || ''
        };
      }
    });

    setData(prev => ({
      ...prev,
      tps: newTps,
      atps: newAtps,
      kktps: newKktps
    }));
    
    setCurrentStep(2);
  };

  if (!isLoaded) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 hidden sm:block">Analisis Kurikulum Merdeka</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm">
              {saveStatus === 'saved' ? (
                <span className="text-green-600 flex items-center"><Save className="w-4 h-4 mr-1" /> Tersimpan lokal</span>
              ) : saveStatus === 'saving' ? (
                <span className="text-gray-500 flex items-center">Menyimpan...</span>
              ) : (
                <span className="text-red-500 flex items-center">Gagal menyimpan</span>
              )}
            </div>
            
            <button
              onClick={() => {
                if(window.confirm('Apakah Anda yakin ingin menghapus semua data dan mengulang dari awal?')) {
                  setData(initialData);
                  setCurrentStep(1);
                  localStorage.removeItem(STORAGE_KEY);
                }
              }}
              className="text-xs text-red-600 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-full flex items-center font-medium transition-colors"
            >
              <RefreshCw className="w-3 h-3 mr-1" /> Mulai Ulang
            </button>
            <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full flex items-center" title="Sinkronisasi Cloud dimatikan">
              <CloudOff className="w-3 h-3 mr-1" /> Offline Mode
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Desktop Sidebar / Mobile Top bar */}
        <div className="w-full md:w-64 shrink-0">
          <nav className="flex md:flex-col overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 gap-2 md:gap-1 sticky top-24">
            {steps.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isPast = currentStep > step.id;
              
              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap min-w-max md:min-w-0 ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700' 
                      : isPast 
                        ? 'text-gray-600 hover:bg-gray-100' 
                        : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <span className={`flex items-center justify-center w-6 h-6 rounded-full mr-3 text-xs ${
                    isActive ? 'bg-blue-600 text-white' : isPast ? 'bg-gray-200 text-gray-700' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {step.id}
                  </span>
                  <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-blue-600' : isPast ? 'text-gray-500' : 'text-gray-400'}`} />
                  {step.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col min-h-[600px]">
          <div className="p-6 md:p-8 flex-1">
            {currentStep === 1 && (
              <Step1Identity 
                data={data.identity} 
                onChange={identity => setData(d => ({ ...d, identity }))} 
                onAiSuccess={handleAiSuccess}
              />
            )}
            {currentStep === 2 && (
              <Step2TP 
                tps={data.tps} 
                onChange={tps => setData(d => ({ ...d, tps }))} 
                cpText={data.identity.cpText} 
              />
            )}
            {currentStep === 3 && (
              <Step3ATP 
                atps={data.atps} 
                onChange={atps => setData(d => ({ ...d, atps }))} 
              />
            )}
            {currentStep === 4 && (
              <Step4KKTP 
                atps={data.atps} 
                kktps={data.kktps} 
                onChange={kktps => setData(d => ({ ...d, kktps }))} 
              />
            )}
            {currentStep === 5 && (
              <Step5Export data={data} />
            )}
          </div>

          <div className="bg-gray-50 p-4 border-t border-gray-200 flex items-center justify-between">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                currentStep === 1 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Sebelumnya
            </button>
            
            <button
              onClick={nextStep}
              disabled={currentStep === steps.length}
              className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                currentStep === steps.length 
                  ? 'text-gray-400 cursor-not-allowed bg-gray-100' 
                  : 'text-white bg-blue-600 hover:bg-blue-700 shadow-sm'
              }`}
            >
              Selanjutnya <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
        
      </main>
    </div>
  );
}

