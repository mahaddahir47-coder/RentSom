import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { FileText, Printer, Search, Eye, X, CheckCircle, Award } from 'lucide-react';
import { Receipt } from '../types.js';

interface ReceiptsViewProps {
  selectedReceiptId: string | null;
  setSelectedReceiptId: (id: string | null) => void;
}

export const ReceiptsView: React.FC<ReceiptsViewProps> = ({
  selectedReceiptId,
  setSelectedReceiptId
}) => {
  const { 
    receipts, tenants, units, properties, t, language 
  } = useApp();

  const [receiptSearch, setReceiptSearch] = React.useState('');

  // Selected receipt detailed calculations
  const activeReceipt = receipts.find(r => r.id === selectedReceiptId);
  const matchedTenant = activeReceipt ? tenants.find(t => t.id === activeReceipt.tenantId) : null;
  const matchedProperty = activeReceipt ? properties.find(p => p.id === activeReceipt.propertyId) : null;
  const matchedUnit = activeReceipt ? units.find(u => u.id === activeReceipt.unitId) : null;

  // Filter receipts
  const filteredReceipts = receipts.filter(r => {
    const tenant = tenants.find(t => t.id === r.tenantId);
    return r.receiptNumber.toLowerCase().includes(receiptSearch.toLowerCase()) || 
      tenant?.name.toLowerCase().includes(receiptSearch.toLowerCase());
  });

  // Handle Standard browser-specific CSS Print layout
  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-left">
      
      {/* Header section */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="h-5.5 w-5.5 text-emerald-600" />
          <span>{t('receipts')} ({receipts.length})</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {language === 'so' ? 'Dooro rasiid kasta si aad u daabacdo ama ula wadaagto macmiilka.' : 'Review generated invoices. Select any record to open a print-ready, high-fidelity tenant receipt.'}
        </p>
      </div>

      {/* Control panel & list */}
      <div className="space-y-4">
        <div className="relative bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-105 border-slate-105 border-slate-105 border-slate-100 dark:border-slate-800">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            id="receipt-search-bar"
            type="text"
            placeholder={language === 'so' ? 'Ku raadi lambarka rasiidka ama magaca...' : 'Key in tenant name or statement number...'}
            value={receiptSearch}
            onChange={(e) => setReceiptSearch(e.target.value)}
            className="w-full bg-slate-50/50 dark:bg-slate-950 pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
          />
        </div>

        {filteredReceipts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 py-12 text-center rounded-2xl">
            <FileText className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-450">{language === 'so' ? 'Ma jiraan rasiidho diyaar ah.' : 'No receipts matched your search query.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReceipts.map(receipt => {
              const tenant = tenants.find(t => t.id === receipt.tenantId);
              const unit = units.find(u => u.id === receipt.unitId);
              const property = properties.find(p => p.id === receipt.propertyId);
              
              return (
                <div 
                  key={receipt.id}
                  id={`receipt-card-${receipt.id}`}
                  className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-4 rounded-xl flex flex-col justify-between hover:shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-xs text-emerald-650 font-bold">{receipt.receiptNumber}</span>
                      <span className="text-[10px] text-slate-400">{new Date(receipt.date).toLocaleDateString()}</span>
                    </div>

                    <div className="text-left space-y-1">
                      <h4 className="text-xs font-bold text-slate-850 dark:text-white truncate">{tenant?.name}</h4>
                      <p className="text-[10px] text-slate-400 font-extrabold truncate">{property?.name} ({unit?.unitNumber})</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-850 pt-2 text-xs">
                      <span className="text-[10px] text-slate-450">{receipt.paymentMethod}</span>
                      <span className="font-black text-slate-900 dark:text-white">${receipt.amount}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedReceiptId(receipt.id)}
                    className="mt-3.5 w-full py-2 bg-slate-55 hover:bg-emerald-600 hover:text-white transition rounded-lg text-[10px] font-bold text-slate-650 dark:text-slate-300 uppercase flex items-center justify-center gap-1 cursor-pointer border border-transparent hover:border-emerald-605"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{language === 'so' ? 'Eeg Rasiidka' : 'Inspect Receipt'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Styled Invoice Overlay for Printing */}
      {selectedReceiptId && activeReceipt && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 text-slate-950 rounded-2xl w-full max-w-lg shadow-2xl p-6 md:p-8 space-y-6 max-h-[95vh] overflow-y-auto relative text-left">
            
            {/* Header logo */}
            <div className="flex justify-between items-start border-b border-dashed border-slate-205 pb-4">
              <div>
                <h4 className="text-2xl font-serif font-black tracking-tight text-slate-900">
                  Rent<span className="text-emerald-600">Som</span>
                </h4>
                <p className="text-[9px] uppercase font-bold text-emerald-700 tracking-widest">{t('appTagline')}</p>
                <p className="text-[9px] text-slate-500 font-semibold">Mogadishu, Somalia | Support: +252 61 555-1111</p>
              </div>

              <div className="text-right">
                <span className="px-2 py-1 bg-emerald-50 text-emerald-800 text-[9px] font-extrabold rounded uppercase tracking-wider block mb-1.5 border border-emerald-100">
                  {language === 'so' ? 'Lagu Bixiyey kire' : 'Official Paid Receipt'}
                </span>
                <p className="text-xs font-mono font-bold text-slate-700">{activeReceipt.receiptNumber}</p>
                <p className="text-[10px] text-slate-450 font-bold mt-1">Date: {new Date(activeReceipt.date).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Receipt Summary Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs font-medium border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <p className="text-[9px] text-slate-400 uppercase font-black">{language === 'so' ? 'Laga Gudoomay' : 'Received From'}</p>
                <h5 className="font-extrabold text-slate-900 text-[13px]">{matchedTenant?.name}</h5>
                <p className="text-slate-500 font-semibold">{matchedTenant?.phone}</p>
                <p className="text-[10px] text-slate-450 font-medium">Nat. ID: {matchedTenant?.idReference}</p>
              </div>

              <div className="space-y-1">
                <p className="text-[9px] text-slate-400 uppercase font-black">{language === 'so' ? 'Meeleynta Hantida' : 'Property & Unit Reference'}</p>
                <h5 className="font-extrabold text-slate-900 text-[13px]">{matchedProperty?.name}</h5>
                <p className="text-emerald-700 font-black uppercase text-[10px]/normal block mb-0.5">Unit Ref: {matchedUnit?.unitNumber}</p>
                <p className="text-[10px] text-slate-500 font-medium">Location: {matchedProperty?.location}</p>
              </div>
            </div>

            {/* Bill Description table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase text-[9px]">
                  <tr>
                    <th className="p-3">Description / Item</th>
                    <th className="p-3">Payment Method</th>
                    <th className="p-3 text-right">Amount Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-705 font-bold">
                  <tr>
                    <td className="p-3">
                      <div>Rental Settlement / Lacag bixin</div>
                      <span className="text-[9px] text-slate-450 font-medium">{activeReceipt.notes || 'Settlement of residential rent'}</span>
                    </td>
                    <td className="p-3 text-slate-650">{activeReceipt.paymentMethod}</td>
                    <td className="p-3 text-right text-slate-900 font-black text-[13px]">${activeReceipt.amount}</td>
                  </tr>
                  
                  {/* Totals Row */}
                  <tr className="bg-emerald-50/40 border-t border-slate-250 font-bold">
                    <td colSpan={2} className="p-3 text-right text-[10px] uppercase font-black text-emerald-805">
                      {language === 'so' ? 'Bedelka Guud (USD)' : 'Total Received (USD)'}
                    </td>
                    <td className="p-3 text-right text-emerald-800 font-black text-base">
                      ${activeReceipt.amount}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Legal Footers / Signatures */}
            <div className="pt-4 grid grid-cols-2 gap-4 text-[10px] border-t border-slate-100">
              <div className="space-y-1 text-slate-505 shrink-0">
                <div className="flex items-center gap-1 text-emerald-700 font-bold">
                  <Award className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Authenticated via RentSom</span>
                </div>
                <p className="text-[9px] text-slate-500 italic">This transaction has been permanently recorded in the digital ledger statement. Recipient represents the official caretaker.</p>
              </div>

              <div className="space-y-4 text-right">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-black block">{language === 'so' ? 'Cali Maamulaha' : 'Authorized Signature'}</span>
                  <p className="font-serif italic text-xs font-bold text-slate-805">{activeReceipt.collector}</p>
                </div>
                <div className="w-36 h-px bg-slate-300 ml-auto" />
              </div>
            </div>

            {/* Quick utility buttons */}
            <div className="pt-4 border-t border-dashed border-slate-200 flex justify-end gap-2.5">
              <button
                onClick={() => setSelectedReceiptId(null)}
                className="py-2.5 px-4 border border-slate-250 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl cursor-pointer"
              >
                {t('cancelButton')}
              </button>
              
              <button
                onClick={handlePrintReceipt}
                id="print-trigger"
                className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-750 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <Printer className="h-4 w-4" />
                <span>Print / PDF Download</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
