import React, { useState } from 'react';
import { TP } from '../types';
import { Plus, Trash2, Edit2, Check } from 'lucide-react';

interface Props {
  tps: TP[];
  onChange: (tps: TP[]) => void;
  cpText: string;
}

export function Step2TP({ tps, onChange, cpText }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TP | null>(null);

  const handleAdd = () => {
    const newTp: TP = {
      id: crypto.randomUUID(),
      kko: '',
      materi: '',
      text: ''
    };
    onChange([...tps, newTp]);
    setEditingId(newTp.id);
    setEditForm(newTp);
  };

  const handleRemove = (id: string) => {
    onChange(tps.filter(tp => tp.id !== id));
  };

  const startEdit = (tp: TP) => {
    setEditingId(tp.id);
    setEditForm(tp);
  };

  const saveEdit = () => {
    if (!editForm) return;
    
    const updated = {
      ...editForm,
      text: `${editForm.kko} ${editForm.materi}`.trim()
    };

    onChange(tps.map(tp => tp.id === updated.id ? updated : tp));
    setEditingId(null);
    setEditForm(null);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">2. Perumusan Tujuan Pembelajaran (TP)</h2>
      
      {cpText && (
        <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
          <h3 className="text-sm font-semibold text-blue-800 mb-1">Referensi Capaian Pembelajaran:</h3>
          <p className="text-sm text-blue-900">{cpText}</p>
        </div>
      )}

      <div className="space-y-4">
        {tps.map((tp, index) => (
          <div key={tp.id} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            {editingId === tp.id && editForm ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Elemen</label>
                    <input
                      type="text"
                      value={editForm.elemen || ''}
                      onChange={e => setEditForm({ ...editForm, elemen: e.target.value })}
                      placeholder="Misal: Umum"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Kata Kerja Operasional (KKO)</label>
                    <input
                      type="text"
                      value={editForm.kko}
                      onChange={e => setEditForm({ ...editForm, kko: e.target.value })}
                      placeholder="Misal: Menganalisis"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Ruang Lingkup Materi</label>
                    <input
                      type="text"
                      value={editForm.materi}
                      onChange={e => setEditForm({ ...editForm, materi: e.target.value })}
                      placeholder="Misal: struktur sel hewan"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={saveEdit}
                    className="flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <Check className="w-4 h-4 mr-1" /> Simpan TP
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
                      {index + 1}
                    </span>
                    <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                      Elemen: {tp.elemen || '-'}
                    </span>
                    <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                      KKO: {tp.kko || '-'}
                    </span>
                    <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                      Materi: {tp.materi || '-'}
                    </span>
                  </div>
                  <p className="text-gray-900 font-medium pl-8">{tp.text || '(Belum ada teks TP)'}</p>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => startEdit(tp)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemove(tp.id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        <button
          onClick={handleAdd}
          className="flex items-center justify-center w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" /> Tambah Tujuan Pembelajaran (TP) Baru
        </button>
      </div>
    </div>
  );
}
