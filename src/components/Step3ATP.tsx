import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { ATP } from '../types';
import { GripVertical } from 'lucide-react';

interface Props {
  atps: ATP[];
  onChange: (atps: ATP[]) => void;
}

export function Step3ATP({ atps, onChange }: Props) {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(atps);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    onChange(items);
  };

  const handleUpdate = (id: string, field: keyof ATP, value: string | number) => {
    onChange(
      atps.map(atp => (atp.id === id ? { ...atp, [field]: value } : atp))
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">3. Alur Tujuan Pembelajaran (ATP)</h2>
      <p className="text-sm text-gray-600">
        Drag and drop ikon <GripVertical className="inline w-4 h-4" /> untuk mengurutkan ATP. Lengkapi Alokasi JP, Strategi, dan Sarpras.
      </p>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="atp-list">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-3"
            >
              {atps.map((atp, index) => (
                // @ts-ignore
                <Draggable key={atp.id} draggableId={atp.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`border rounded-lg bg-white shadow-sm overflow-hidden ${
                        snapshot.isDragging ? 'ring-2 ring-blue-500 shadow-md' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex">
                        <div
                          {...provided.dragHandleProps}
                          className="flex items-center justify-center px-2 bg-gray-50 border-r border-gray-200 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
                        >
                          <GripVertical className="w-5 h-5" />
                        </div>
                        <div className="p-4 flex-1">
                          <div className="flex flex-col mb-3">
                            <div className="flex items-start">
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mr-3 mt-0.5 shrink-0">
                                {index + 1}
                              </span>
                              <p className="text-sm font-medium text-gray-900">{atp.text}</p>
                            </div>
                            <div className="mt-2 pl-9">
                              <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                Elemen: {atp.elemen || '-'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pl-9">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Elemen</label>
                              <input
                                type="text"
                                value={atp.elemen || ''}
                                onChange={(e) => handleUpdate(atp.id, 'elemen', e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="Umum"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Alokasi (JP)</label>
                              <input
                                type="number"
                                min="0"
                                value={atp.jp || ''}
                                onChange={(e) => handleUpdate(atp.id, 'jp', parseInt(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="Misal: 4"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Strategi/Metode</label>
                              <input
                                type="text"
                                value={atp.strategi || ''}
                                onChange={(e) => handleUpdate(atp.id, 'strategi', e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="PBL, Diskusi, dll"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Sarpras</label>
                              <input
                                type="text"
                                value={atp.sarpras || ''}
                                onChange={(e) => handleUpdate(atp.id, 'sarpras', e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="Proyektor, Buku, dll"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      
      {atps.length === 0 && (
        <div className="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-gray-200 rounded-lg">
          Belum ada Tujuan Pembelajaran. Silakan tambahkan di Langkah 2.
        </div>
      )}
    </div>
  );
}
