import React from 'react';
import { AppState, ATP } from '../types';
import { Download, FileText } from 'lucide-react';
import { saveAs } from 'file-saver';

interface Props {
  data: AppState;
}

export function Step5Export({ data }: Props) {
  
  const groupByElement = (atps: ATP[]) => {
    return atps.reduce((acc, atp) => {
      const elemen = atp.elemen || 'Umum';
      if (!acc[elemen]) acc[elemen] = [];
      acc[elemen].push(atp);
      return acc;
    }, {} as Record<string, ATP[]>);
  };

  const groupedATPs = groupByElement(data.atps);
  
  const kkoSet = new Set(data.tps.map(tp => tp.kko).filter(Boolean));
  const materiSet = new Set(data.tps.map(tp => tp.materi).filter(Boolean));

  const generateHTMLString = () => {
    return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Analisis Kurikulum Merdeka - ${data.identity.subject}</title>
<style>
  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 1000px; margin: 0 auto; padding: 20px; }
  h1, h2, h3, h4 { color: #2c3e50; }
  h3 { margin-top: 30px; border-bottom: 2px solid #2c3e50; padding-bottom: 5px; }
  .header { text-align: center; border-bottom: 2px solid #2c3e50; padding-bottom: 20px; margin-bottom: 30px; }
  .identity-table { width: 100%; margin-bottom: 30px; border-collapse: collapse; }
  .identity-table td { padding: 8px; border: 1px solid #ddd; }
  .identity-table td:first-child { font-weight: bold; width: 30%; background-color: #f9f9f9; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
  th, td { border: 1px solid #ddd; padding: 10px; text-align: left; vertical-align: top; }
  th { background-color: #f2f2f2; font-weight: bold; }
  .kktp-th { background-color: #e9ecef; }
  .group-header { background-color: #e2e8f0; font-weight: bold; }
  .kompetensi-box { background-color: #f8f9fa; border: 1px solid #ddd; padding: 15px; margin-bottom: 15px; border-radius: 4px; }
  @media print {
    body { padding: 0; }
    .no-print { display: none; }
  }
</style>
</head>
<body>
  <div class="header">
    <h1>Analisis Kurikulum Merdeka (CP ke KKTP)</h1>
    <h2>${data.identity.schoolName}</h2>
  </div>

  <table class="identity-table">
    <tr><td>Mata Pelajaran</td><td>${data.identity.subject || '-'}</td></tr>
    <tr><td>Fase / Kelas</td><td>${data.identity.phase || '-'} / ${data.identity.grade || '-'}</td></tr>
    <tr><td>Semester</td><td>${data.identity.semester || '-'}</td></tr>
  </table>

  <h3>A. CAPAIAN PEMBELAJARAN (CP) BERDASARKAN ELEMEN</h3>
  <table>
    <thead>
      <tr>
        <th width="30%">Elemen</th>
        <th width="70%">Capaian Pembelajaran</th>
      </tr>
    </thead>
    <tbody>
      ${(data.identity.elementCPs || []).map((ecp) => `
        <tr>
          <td><strong>${ecp.element || '-'}</strong></td>
          <td>${ecp.cpText || '-'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h3>B. ANALISIS KOMPETENSI DAN MATERI (TP)</h3>
  <div class="kompetensi-box">
    <p><strong>KATA KERJA KOMPETENSI:</strong> ${Array.from(kkoSet).join(', ') || '-'}</p>
    <p><strong>MATERI / KONTEN INTI:</strong> ${Array.from(materiSet).join(', ') || '-'}</p>
  </div>
  <table>
    <thead>
      <tr>
        <th width="5%">No</th>
        <th width="20%">Elemen Pembelajaran</th>
        <th width="35%">Rumusan Tujuan Pembelajaran (TP)</th>
        <th width="15%">Aspek Kompetensi</th>
        <th width="25%">Materi Spesifik</th>
      </tr>
    </thead>
    <tbody>
      ${data.tps.map((tp, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${tp.elemen || '-'}</td>
          <td>${tp.text}</td>
          <td>${tp.kko || '-'}</td>
          <td>${tp.materi || '-'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h3>C. ALUR TUJUAN PEMBELAJARAN (ATP)</h3>
  <table>
    <thead>
      <tr>
        <th width="5%">No</th>
        <th width="20%">Elemen</th>
        <th width="35%">Tujuan Pembelajaran</th>
        <th width="5%">JP</th>
        <th width="15%">Metode / Aktivitas</th>
        <th width="20%">Sarana Prasarana</th>
      </tr>
    </thead>
    <tbody>
      ${data.atps.map((atp, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${atp.elemen || '-'}</td>
          <td>${atp.text}</td>
          <td>${atp.jp || '-'}</td>
          <td>${atp.strategi || '-'}</td>
          <td>${atp.sarpras || '-'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h3>D. KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)</h3>
  <table>
    <thead>
      <tr>
        <th width="15%">Tujuan Pembelajaran</th>
        <th width="15%">Indikator Asesmen</th>
        <th width="17%" class="kktp-th">Baru Berkembang <br><small>(0-60)</small></th>
        <th width="17%" class="kktp-th">Layak <br><small>(61-75)</small></th>
        <th width="17%" class="kktp-th">Cakap <br><small>(76-85)</small></th>
        <th width="17%" class="kktp-th">Mahir <br><small>(86-100)</small></th>
      </tr>
    </thead>
    <tbody>
      ${Object.entries(groupedATPs).map(([elemen, atps]) => `
        <tr>
          <td colspan="6" class="group-header">Elemen: ${elemen}</td>
        </tr>
        ${atps.map(atp => {
          const k = data.kktps[atp.id] || {indikator:[], baruBerkembang:'', layak:'', cakap:'', mahir:''};
          const inds = (k.indikator || []).length > 0 
            ? '<ul style="margin:0; padding-left:15px; font-size:0.9em;">' + k.indikator.map(i => `<li>${i}</li>`).join('') + '</ul>' 
            : '-';
          return `
          <tr>
            <td>${atp.text}</td>
            <td>${inds}</td>
            <td>${k.baruBerkembang || '-'}</td>
            <td>${k.layak || '-'}</td>
            <td>${k.cakap || '-'}</td>
            <td>${k.mahir || '-'}</td>
          </tr>
          `;
        }).join('')}
      `).join('')}
    </tbody>
  </table>
</body>
</html>
    `.trim();
  };

  const handlePrint = () => {
    const html = generateHTMLString();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  const exportWord = () => {
    const html = generateHTMLString();
    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword'
    });
    saveAs(blob, `Analisis_Kurikulum_${data.identity.subject.replace(/\s+/g, '_')}.doc`);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">5. Dokumen Akhir & Cetak</h2>
      <p className="text-sm text-gray-600">
        Pratinjau dokumen Anda di bawah ini. Anda dapat mencetak ke PDF atau mengekspor ke MS Word.
      </p>

      <div className="flex flex-wrap gap-4 mb-8">
        <button
          onClick={handlePrint}
          className="flex items-center px-4 py-2 bg-gray-800 text-white text-sm font-medium rounded-md hover:bg-gray-900 transition-colors"
        >
          <FileText className="w-4 h-4 mr-2" /> Cetak / Simpan PDF
        </button>
        <button
          onClick={exportWord}
          className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
        >
          <Download className="w-4 h-4 mr-2" /> Export ke Word
        </button>
      </div>

      <div className="border border-gray-300 shadow-lg rounded-lg p-8 bg-white max-w-4xl mx-auto overflow-auto max-h-[600px] print:max-h-none print:shadow-none print:border-none">
        <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Analisis Kurikulum Merdeka (CP ke KKTP)</h1>
          <h2 className="text-xl font-semibold text-gray-700">{data.identity.schoolName || '[Nama Sekolah]'}</h2>
        </div>

        <table className="w-full text-sm mb-6">
          <tbody>
            <tr>
              <td className="font-semibold w-1/3 py-1">Mata Pelajaran</td>
              <td>: {data.identity.subject || '-'}</td>
            </tr>
            <tr>
              <td className="font-semibold py-1">Fase / Kelas</td>
              <td>: {data.identity.phase || '-'} / {data.identity.grade || '-'}</td>
            </tr>
            <tr>
              <td className="font-semibold py-1">Semester</td>
              <td>: {data.identity.semester || '-'}</td>
            </tr>
          </tbody>
        </table>

        {/* POINT A */}
        <div className="mb-8">
          <h3 className="font-bold text-lg mb-3 border-b-2 border-gray-800 pb-1">A. CAPAIAN PEMBELAJARAN (CP) BERDASARKAN ELEMEN</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-left w-1/3">Elemen</th>
                <th className="border border-gray-300 p-2 text-left">Capaian Pembelajaran</th>
              </tr>
            </thead>
            <tbody>
              {(data.identity.elementCPs || []).map((ecp, i) => (
                <tr key={ecp.id || i}>
                  <td className="border border-gray-300 p-2 font-semibold align-top">{ecp.element || '-'}</td>
                  <td className="border border-gray-300 p-2 whitespace-pre-wrap align-top">{ecp.cpText || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* POINT B */}
        <div className="mb-8 overflow-x-auto">
          <h3 className="font-bold text-lg mb-3 border-b-2 border-gray-800 pb-1">B. ANALISIS KOMPETENSI DAN MATERI (TP)</h3>
          
          <div className="bg-gray-50 border border-gray-200 p-4 rounded-md mb-4 text-sm">
            <div className="mb-2"><strong className="text-gray-800">KATA KERJA KOMPETENSI:</strong> <span className="text-gray-700">{Array.from(kkoSet).join(', ') || '-'}</span></div>
            <div><strong className="text-gray-800">MATERI / KONTEN INTI:</strong> <span className="text-gray-700">{Array.from(materiSet).join(', ') || '-'}</span></div>
          </div>

          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-left w-12">No</th>
                <th className="border border-gray-300 p-2 text-left w-1/5">Elemen Pembelajaran</th>
                <th className="border border-gray-300 p-2 text-left">Rumusan Tujuan Pembelajaran (TP)</th>
                <th className="border border-gray-300 p-2 text-left w-1/5">Aspek Kompetensi</th>
                <th className="border border-gray-300 p-2 text-left w-1/5">Materi Spesifik</th>
              </tr>
            </thead>
            <tbody>
              {data.tps.map((tp, i) => (
                <tr key={tp.id}>
                  <td className="border border-gray-300 p-2 text-center align-top">{i + 1}</td>
                  <td className="border border-gray-300 p-2 align-top">{tp.elemen || '-'}</td>
                  <td className="border border-gray-300 p-2 align-top">{tp.text}</td>
                  <td className="border border-gray-300 p-2 align-top">{tp.kko || '-'}</td>
                  <td className="border border-gray-300 p-2 align-top">{tp.materi || '-'}</td>
                </tr>
              ))}
              {data.tps.length === 0 && (
                <tr><td colSpan={5} className="border border-gray-300 p-2 text-center text-gray-500">Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* POINT C */}
        <div className="mb-8 overflow-x-auto">
          <h3 className="font-bold text-lg mb-3 border-b-2 border-gray-800 pb-1">C. ALUR TUJUAN PEMBELAJARAN (ATP)</h3>
          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-left w-12">No</th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Elemen</th>
                <th className="border border-gray-300 p-2 text-left">Tujuan Pembelajaran</th>
                <th className="border border-gray-300 p-2 text-center w-12">JP</th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Metode / Aktivitas</th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Sarpras</th>
              </tr>
            </thead>
            <tbody>
              {data.atps.map((atp, i) => (
                <tr key={atp.id}>
                  <td className="border border-gray-300 p-2 text-center align-top">{i + 1}</td>
                  <td className="border border-gray-300 p-2 align-top">{atp.elemen || '-'}</td>
                  <td className="border border-gray-300 p-2 align-top">{atp.text}</td>
                  <td className="border border-gray-300 p-2 text-center align-top">{atp.jp || '-'}</td>
                  <td className="border border-gray-300 p-2 align-top">{atp.strategi || '-'}</td>
                  <td className="border border-gray-300 p-2 align-top">{atp.sarpras || '-'}</td>
                </tr>
              ))}
              {data.atps.length === 0 && (
                <tr><td colSpan={6} className="border border-gray-300 p-2 text-center text-gray-500">Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* POINT D */}
        <div className="overflow-x-auto">
          <h3 className="font-bold text-lg mb-3 border-b-2 border-gray-800 pb-1">D. KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)</h3>
          <table className="w-full text-sm border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-left w-1/6">Tujuan Pembelajaran</th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Indikator Asesmen</th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Baru Berkembang <div className="text-xs font-normal text-gray-500">(0-60)</div></th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Layak <div className="text-xs font-normal text-gray-500">(61-75)</div></th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Cakap <div className="text-xs font-normal text-gray-500">(76-85)</div></th>
                <th className="border border-gray-300 p-2 text-left w-1/6">Mahir <div className="text-xs font-normal text-gray-500">(86-100)</div></th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(groupedATPs).map(([elemen, atps]) => (
                <React.Fragment key={elemen}>
                  <tr>
                    <td colSpan={6} className="border border-gray-300 p-2 bg-gray-50 font-bold text-gray-800">
                      Elemen: {elemen}
                    </td>
                  </tr>
                  {atps.map((atp) => {
                    const k = data.kktps[atp.id] || {} as any;
                    return (
                      <tr key={atp.id}>
                        <td className="border border-gray-300 p-2 font-medium align-top">{atp.text}</td>
                        <td className="border border-gray-300 p-2 align-top">
                          {k.indikator && k.indikator.length > 0 ? (
                            <ul className="list-disc pl-4 space-y-1">
                              {k.indikator.map((ind, i) => <li key={i}>{ind}</li>)}
                            </ul>
                          ) : '-'}
                        </td>
                        <td className="border border-gray-300 p-2 text-red-700 bg-red-50/30 align-top">{k.baruBerkembang || '-'}</td>
                        <td className="border border-gray-300 p-2 text-yellow-700 bg-yellow-50/30 align-top">{k.layak || '-'}</td>
                        <td className="border border-gray-300 p-2 text-blue-700 bg-blue-50/30 align-top">{k.cakap || '-'}</td>
                        <td className="border border-gray-300 p-2 text-green-700 bg-green-50/30 align-top">{k.mahir || '-'}</td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))}
              {data.atps.length === 0 && (
                <tr><td colSpan={6} className="border border-gray-300 p-2 text-center text-gray-500">Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

