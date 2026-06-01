import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Coins, Plus, Search, DollarSign, Calendar, CheckSquare, 
  HelpCircle, Sparkles, FileText, Smartphone, ArrowUpRight, ArrowDownRight, Printer
} from 'lucide-react';
import { PaymentMethod, Payment } from '../types.js';

interface PaymentsViewProps {
  showRecordModal: boolean;
  setShowRecordModal: (show: boolean) => void;
  preselectedTenantId: string | null;
  setPreselectedTenantId: (id: string | null) => void;
  onReceiptClick: (receiptId: string) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  showRecordModal,
  setShowRecordModal,
  preselectedTenantId,
  setPreselectedTenantId,
  onReceiptClick
}) => {
  const { 
    payments, tenants, units, properties, recordPayment, receipts, language, t 
  } = useApp();

  const [paymentSearch, setPaymentSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<string>('All');

  // Form parameters
  const [payTenantId, setPayTenantId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('EVC Plus');
  const [payRef, setPayRef] = useState('');
  const [payCollector, setPayCollector] = useState('Suleiman Omar (Manager)');
  const [payNotes, setPayNotes] = useState('');

  // Handle modal show with preselected parameters
  React.useEffect(() => {
    if (preselectedTenantId) {
      setPayTenantId(preselectedTenantId);
      // Pre-fill ref based on EVC or Zaad for Somalia style
      generateRefNumber();
    } else {
      setPayTenantId('');
    }
  }, [preselectedTenantId, showRecordModal]);

  const generateRefNumber = () => {
    const seedPart = Math.floor(Math.random() * 89999 + 10000);
    if (payMethod === 'EVC Plus') {
      setPayRef(`EVC-${seedPart}`);
    } else if (payMethod === 'Zaad') {
      setPayRef(`ZAD-${seedPart}`);
    } else if (payMethod === 'Bank Transfer') {
      setPayRef(`IBS-${seedPart}`);
    } else {
      setPayRef(`CSH-${seedPart}`);
    }
  };

  // Trigger ref refresh on method change
  React.useEffect(() => {
    generateRefNumber();
  }, [payMethod]);

  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTenantId || !payAmount || Number(payAmount) <= 0) return;

    // Discover unit and property for tenant
    const ten = tenants.find(t => t.id === payTenantId);
    if (!ten) return;

    const data = await recordPayment({
      tenantId: payTenantId,
      unitId: ten.unitId,
      propertyId: ten.propertyId,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      collector: payCollector,
      referenceNumber: payRef,
      notes: payNotes
    });

    // Reset
    setPayTenantId('');
    setPayAmount('');
    setPayMethod('EVC Plus');
    setPayNotes('');
    setPreselectedTenantId(null);
    setShowRecordModal(false);

    // Auto open generated receipt!
    if (data && data.receipt) {
      onReceiptClick(data.receipt.id);
    }
  };

  // Find pre-calculated arrears for helper text
  const selectedTenantObj = tenants.find(t => t.id === (payTenantId || preselectedTenantId));
  const associatedUnitObj = selectedTenantObj ? units.find(u => u.id === selectedTenantObj.unitId) : null;

  // Filter Payments
  const filteredPayments = payments.filter(p => {
    const tenant = tenants.find(t => t.id === p.tenantId);
    const matchesTenantSearch = tenant?.name.toLowerCase().includes(paymentSearch.toLowerCase()) || 
      p.referenceNumber.toLowerCase().includes(paymentSearch.toLowerCase());
    const matchesMethod = methodFilter === 'All' || p.paymentMethod === methodFilter;
    return matchesTenantSearch && matchesMethod;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-left">
      
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Coins className="h-5.5 w-5.5 text-emerald-600" />
            <span>{t('payments')} ({payments.length})</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {language === 'so' ? 'Bixinta EVC Plus, Zaad, Cash, iyo Bank Transfer si toos ah u duub.' : 'Log and trace rental transactions. Recording payments auto-generates statements & invoices.'}
          </p>
        </div>

        <button
          onClick={() => setShowRecordModal(true)}
          id="record-pay-trigger"
          className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>{t('recordPaymentTitle')}</span>
        </button>
      </div>

      {/* Database logs */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-105 border-slate-100 dark:border-slate-800">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="payment-search"
              type="text"
              placeholder={language === 'so' ? 'Ku raadi tixraaca ama magaca...' : 'Search by tenant name or reference number...'}
              value={paymentSearch}
              onChange={(e) => setPaymentSearch(e.target.value)}
              className="w-full bg-slate-50/50 dark:bg-slate-950 pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
            />
          </div>

          <div className="flex gap-2">
            <select
              id="payment-method-filter"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-350 font-bold focus:outline-none"
            >
              <option value="All">{language === 'so' ? 'Noocyada Bixinta' : 'All Methods'}</option>
              <option value="EVC Plus">EVC Plus</option>
              <option value="Zaad">Zaad</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
        </div>

        {/* Transactions list */}
        {filteredPayments.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 py-12 text-center rounded-2xl">
            <Coins className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-450">{language === 'so' ? 'Ma jiraan wax bixinno ah oo la helay.' : 'No recorded transactions matched your parameters.'}</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] text-left">
                <thead className="bg-slate-55 dark:bg-slate-950/80 border-b border-slate-150/70 dark:border-slate-855 text-slate-500 font-extrabold uppercase tracking-tight">
                  <tr>
                    <th className="p-3.5">{t('date')}</th>
                    <th className="p-3.5">{t('tenantName')}</th>
                    <th className="p-3.5">{t('propertyName')}</th>
                    <th className="p-3.5">{t('paymentMethod')}</th>
                    <th className="p-3.5">{t('refNumber')}</th>
                    <th className="p-3.5">{t('amount')}</th>
                    <th className="p-3.5 pr-4 text-right">Rasiidka</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-105 divide-slate-100 dark:divide-slate-850 font-semibold">
                  {filteredPayments.map(payment => {
                    const ten = tenants.find(t => t.id === payment.tenantId);
                    const pr = properties.find(p => p.id === payment.propertyId);
                    const un = units.find(u => u.id === payment.unitId);
                    
                    // Match a receipt from paymentId
                    const targetReceipt = receipts.find(r => r.paymentId === payment.id);

                    return (
                      <tr key={payment.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition">
                        <td className="p-3.5">
                          {new Date(payment.date).toLocaleDateString()}
                          <p className="text-[9px] text-slate-400">{new Date(payment.date).toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit'})}</p>
                        </td>
                        <td className="p-3.5">
                          <div className="font-extrabold text-slate-850 dark:text-white">{ten?.name || 'Deleted Tenant'}</div>
                          <span className="text-[9px] text-slate-450">{ten?.phone}</span>
                        </td>
                        <td className="p-3.5">
                          <div>{pr?.name}</div>
                          <span className="text-[9px] text-emerald-600 uppercase font-black block">{un?.unitNumber}</span>
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-extrabold ${
                            payment.paymentMethod === 'EVC Plus' || payment.paymentMethod === 'Zaad' 
                              ? 'bg-emerald-50 dark:bg-emerald-955/20 text-emerald-705' 
                              : 'bg-indigo-50 dark:bg-indigo-955/20 text-indigo-700'
                          }`}>
                            {payment.paymentMethod}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono text-slate-500 dark:text-slate-400">{payment.referenceNumber}</td>
                        <td className="p-3.5 font-black text-[13px] text-slate-900 dark:text-white">${payment.amount}</td>
                        <td className="p-3.5 pr-4 text-right">
                          {targetReceipt ? (
                            <button
                              onClick={() => onReceiptClick(targetReceipt.id)}
                              className="py-1 px-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-705 text-[10px] uppercase font-bold text-slate-700 dark:text-slate-400 rounded-lg hover:border-emerald-500 hover:text-emerald-600 flex items-center gap-1 cursor-pointer ml-auto"
                            >
                              <FileText className="h-3 w-3 text-emerald-505" />
                              <span>View Receipt</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 italic text-[10px]">No Receipt</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Record Payment Form Modal */}
      {showRecordModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2.5">
              {t('recordPaymentTitle')}
            </h3>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 shadow-none">
              
              {/* Tenant Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('tenantName')}*</label>
                <select
                  id="modal-payment-tenant"
                  required
                  value={payTenantId}
                  onChange={(e) => setPayTenantId(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                >
                  <option value="">{language === 'so' ? 'Dooro Kiraystaha...' : 'Select Tenant...'}</option>
                  {tenants.map(t => {
                    const matchedUnit = units.find(u => u.id === t.unitId);
                    return (
                      <option key={t.id} value={t.id}>
                        {t.name} (Unit: {matchedUnit?.unitNumber} - ${matchedUnit?.rentAmount}/mo)
                      </option>
                    );
                  })}
                </select>
                
                {/* Visual assistant helper: Rent & Expected payment prompt */}
                {selectedTenantObj && associatedUnitObj && (
                  <p className="mt-1.5 text-[10px] text-emerald-600 font-extrabold">
                    {language === 'so' 
                      ? `Kirada bishii: $${associatedUnitObj.rentAmount} | Caddadka la rabo kireeysiga: $${associatedUnitObj.rentAmount}` 
                      : `Monthly Rent: $${associatedUnitObj.rentAmount} | Standard Move-in Deposit: $${associatedUnitObj.depositAmount}`}
                  </p>
                )}
              </div>

              {/* Amount and Method */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('amount')} ($)*</label>
                  <input
                    id="modal-payment-amount"
                    type="number"
                    required
                    placeholder="e.g. 300"
                    min="1"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('paymentMethod')}</label>
                  <select
                    id="modal-payment-method"
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="EVC Plus">EVC Plus 🇸🇴</option>
                    <option value="Zaad">Zaad 🇸🇴</option>
                    <option value="Cash">Cash / Lacag caddaan</option>
                    <option value="Bank Transfer">Bank Transfer / Xawaalad</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              {/* Reference and Collector info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('refNumber')}*</label>
                  <input
                    id="modal-payment-ref"
                    type="text"
                    required
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    className="mt-1 block w-full px-3 py-4 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('collector')}</label>
                  <input
                    id="modal-payment-collector"
                    type="text"
                    value={payCollector}
                    onChange={(e) => setPayCollector(e.target.value)}
                    className="mt-1 block w-full px-3 py-4 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-750 dark:text-slate-300 uppercase tracking-wide">{t('notes')}</label>
                <textarea
                  id="modal-payment-notes"
                  rows={2}
                  placeholder="Additional billing comments..."
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs focus:outline-none"
                />
              </div>

              {/* EVC/Zaad Somalia Mobile money prompt indicator */}
              {(payMethod === 'EVC Plus' || payMethod === 'Zaad') && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100/40 rounded-xl flex items-center gap-2 text-[11px] text-emerald-800 dark:text-emerald-450 leading-relaxed font-semibold">
                  <Smartphone className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'so'
                      ? 'Nidaamka RentSom wuxuu si toos ah u xaqiijin doonaa tixraaca lacag bixinta ee EVC/Zaad ee aad kor ku qortay.'
                      : 'EVC Plus / Zaad transaction logged. Receipts are compiled with automatic tax-invoice parameters.'}
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    setPreselectedTenantId(null);
                    setShowRecordModal(false);
                  }}
                  className="py-2 px-4 border border-slate-205 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-55 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('cancelButton')}
                </button>
                
                <button
                  type="submit"
                  id="submit-record-payment"
                  className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('saveButton')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
