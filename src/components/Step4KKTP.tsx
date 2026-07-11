import React from 'react';
import { ATP, KKTP } from '../types';

interface Props {
  atps: ATP[];
  kktps: Record<string, KKTP>;
  onChange: (kktps: Record<string, KKTP>) => void;
}

export function Step4KKTP({ atps, kktps, onChange }: Props) {
  const handleUpdate = (tpId: string, field: keyof KKTP, value: any) => {
    const current = kktps[tpId] || {
      tpId,
      indikator: [],
      baruBerkembang: '',
      layak: '',
      cakap: '',
      mahir: ''
    };
    
    onChange({
      ...kktps,
      [tpId]: { ...current, [field]: value }
    });
  };

  const handleIndikatorChange = (tpId: string, index: number, value: string) => {
    const current = kktps[tpId] || { tpId, indikator: [], baruBerkembang: '', layak: '', cakap: '', mahir: '' };
    const newIndikator = [...(current.indikator || [])];
    newIndikator[index] = value;
    handleUpdate(tpId, 'indikator', newIndikator);
  };

  const addIndikator = (tpId: string) => {
    const current = kktps[tpId] || { tpId, indikator: [], baruBerkembang: '', layak: '', cakap: '', mahir: '' };
    const newIndikator = [...(current.indikator || []), ''];
    handleUpdate(tpId, 'indikator', newIndikator);
  };

  const removeIndikator = (tpId: string, index: number) => {
    const current = kktps[tpId] || { tpId, indikator: [], baruBerkembang: '', layak: '', cakap: '', mahir: '' };
    const newIndikator = [...(current.indikator || [])];
    newIndikator.splice(index, 1);
    handleUpdate(tpId, 'indikator', newIndikator);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">4. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)</h2>
      <p className="text-sm text-gray-600">
        Isi indikator (sub-bagian kompetensi) dan level kualitas belajar siswa untuk setiap Tujuan Pembelajaran.
      </p>

      {atps.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-gray-200 rounded-lg">
          Belum ada Tujuan Pembelajaran. Silakan tambahkan di Langkah 2.
        </div>
      ) : (
        <div className="space-y-8">
          {atps.map((atp, index) => {
            const kktp = kktps[atp.id] || { indikator: [], baruBerkembang: '', layak: '', cakap: '', mahir: '' };
            return (
              <div key={atp.id} className="border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden">
                <div className="bg-gray-50 p-4 border-b border-gray-200 flex items-start">
                   <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mr-3 shrink-0">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mt-0.5">{atp.text}</h3>
                      {atp.elemen && <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-0.5 rounded mt-1 inline-block">Elemen: {atp.elemen}</span>}
                    </div>
                </div>

                <div className="p-4 border-b border-gray-200">
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-sm font-medium text-gray-800">Indikator Asesmen</label>
                    <button 
                      onClick={() => addIndikator(atp.id)}
                      className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2 py-1 rounded border border-blue-200 transition-colors"
                    >
                      + Tambah Indikator
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(!kktp.indikator || kktp.indikator.length === 0) ? (
                      <p className="text-xs text-gray-500 italic">Belum ada indikator. Klik Tambah Indikator.</p>
                    ) : (
                      kktp.indikator.map((ind, i) => (
                        <div key={i} className="flex gap-2 items-start">
                          <span className="text-sm font-medium text-gray-500 pt-2">{index + 1}.{i + 1}</span>
                          <textarea
                            value={ind}
                            onChange={(e) => handleIndikatorChange(atp.id, i, e.target.value)}
                            rows={1}
                            className="flex-1 p-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none min-h-[38px] resize-none"
                            placeholder="Mampu mendeskripsikan..."
                          />
                          <button 
                            onClick={() => removeIndikator(atp.id, i)}
                            className="p-2 text-gray-400 hover:text-red-500 mt-1"
                            title="Hapus Indikator"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                
                <div className="p-4 overflow-x-auto">
                  <h4 className="text-sm font-medium text-gray-800 mb-3">Rubrik KKTP</h4>
                  <table className="w-full text-sm text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr>
                        <th className="w-1/4 pb-2 font-medium text-red-600">Baru Berkembang <br/><span className="text-xs font-normal text-red-500">(0-60)</span></th>
                        <th className="w-1/4 pb-2 font-medium text-yellow-600">Layak <br/><span className="text-xs font-normal text-yellow-500">(61-75)</span></th>
                        <th className="w-1/4 pb-2 font-medium text-blue-600">Cakap <br/><span className="text-xs font-normal text-blue-500">(76-85)</span></th>
                        <th className="w-1/4 pb-2 font-medium text-green-600">Mahir <br/><span className="text-xs font-normal text-green-500">(86-100)</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="pr-2 align-top">
                          <textarea
                            value={kktp.baruBerkembang}
                            onChange={(e) => handleUpdate(atp.id, 'baruBerkembang', e.target.value)}
                            className="w-full p-2 border border-red-200 bg-red-50 rounded-md text-xs focus:ring-1 focus:ring-red-500 focus:outline-none min-h-[100px]"
                            placeholder="Peserta didik belum mampu..."
                          />
                        </td>
                        <td className="px-1 align-top">
                          <textarea
                            value={kktp.layak}
                            onChange={(e) => handleUpdate(atp.id, 'layak', e.target.value)}
                            className="w-full p-2 border border-yellow-200 bg-yellow-50 rounded-md text-xs focus:ring-1 focus:ring-yellow-500 focus:outline-none min-h-[100px]"
                            placeholder="Peserta didik mampu dengan bantuan..."
                          />
                        </td>
                        <td className="px-1 align-top">
                          <textarea
                            value={kktp.cakap}
                            onChange={(e) => handleUpdate(atp.id, 'cakap', e.target.value)}
                            className="w-full p-2 border border-blue-200 bg-blue-50 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none min-h-[100px]"
                            placeholder="Peserta didik mampu secara mandiri..."
                          />
                        </td>
                        <td className="pl-2 align-top">
                          <textarea
                            value={kktp.mahir}
                            onChange={(e) => handleUpdate(atp.id, 'mahir', e.target.value)}
                            className="w-full p-2 border border-green-200 bg-green-50 rounded-md text-xs focus:ring-1 focus:ring-green-500 focus:outline-none min-h-[100px]"
                            placeholder="Peserta didik mampu dan dapat mengajarkan..."
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
