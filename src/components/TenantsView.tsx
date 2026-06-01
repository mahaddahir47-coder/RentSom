import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Users, User, Phone, MapPin, Search, Calendar, 
  Plus, DollarSign, MessageSquare, Copy, Check, FileText, ChevronRight, Download, Eye, Building
} from 'lucide-react';
import { Tenant, Unit, Property } from '../types.js';

interface TenantsViewProps {
  selectedTenantId: string | null;
  setSelectedTenantId: (id: string | null) => void;
  openPaymentModal: (tenantId: string) => void;
  showAddTenantModal: boolean;
  setShowAddTenantModal: (show: boolean) => void;
  preloadedApplicantData?: {
    name: string;
    phone: string;
    idReference?: string;
    propertyId: string;
    unitId: string;
  } | null;
  clearPreloadedApplicantData?: () => void;
}

export const TenantsView: React.FC<TenantsViewProps> = ({
  selectedTenantId,
  setSelectedTenantId,
  openPaymentModal,
  showAddTenantModal,
  setShowAddTenantModal,
  preloadedApplicantData,
  clearPreloadedApplicantData
}) => {
  const { 
    tenants, units, properties, ledgerEntries, payments, addTenant, editTenant, language, t 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedRemType, setCopiedRemType] = useState<string | null>(null);
  const [filterPropertyId, setFilterPropertyId] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<'Active' | 'Past'>('Active');

  React.useEffect(() => {
    if (preloadedApplicantData && showAddTenantModal) {
      setTenantName(preloadedApplicantData.name);
      setTenantPhone(preloadedApplicantData.phone);
      setTenantIdRef(preloadedApplicantData.idReference || '');
      setSelPropId(preloadedApplicantData.propertyId);
      setSelUnitId(preloadedApplicantData.unitId);
    }
  }, [preloadedApplicantData, showAddTenantModal]);

  // Form states
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [tenantIdRef, setTenantIdRef] = useState('');
  const [leaseStart, setLeaseStart] = useState('');
  const [leaseEnd, setLeaseEnd] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [tenantNotes, setTenantNotes] = useState('');
  const [selPropId, setSelPropId] = useState('');
  const [selUnitId, setSelUnitId] = useState('');

  // Selected Tenant context
  const selectedTenant = tenants.find(t => t.id === selectedTenantId);
  const selectedUnit = selectedTenant ? units.find(u => u.id === selectedTenant.unitId) : null;
  const selectedProperty = selectedTenant ? properties.find(p => p.id === selectedTenant.propertyId) : null;
  const selectedLedger = selectedTenant ? ledgerEntries.filter(le => le.tenantId === selectedTenantId) : [];

  // Filter vacant units dynamically based on property selected in form
  const availableUnitsForForm = units.filter(u => u.propertyId === selPropId && u.status === 'Vacant');

  // Handle Register Tenant
  const handleRegisterTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName || !tenantPhone || !selPropId || !selUnitId || !leaseStart || !leaseEnd) return;

    await addTenant({
      name: tenantName,
      phone: tenantPhone,
      idReference: tenantIdRef,
      leaseStartDate: leaseStart,
      leaseEndDate: leaseEnd,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
      notes: tenantNotes,
      propertyId: selPropId,
      unitId: selUnitId
    });

    // Reset Form
    setTenantName('');
    setTenantPhone('');
    setTenantIdRef('');
    setLeaseStart('');
    setLeaseEnd('');
    setEmergencyName('');
    setEmergencyPhone('');
    setTenantNotes('');
    setSelPropId('');
    setSelUnitId('');
    setShowAddTenantModal(false);
    clearPreloadedApplicantData?.();
  };

  // Generate Reminders Copy
  const copyReminderTemplate = (type: 'sms' | 'whatsapp') => {
    if (!selectedTenant || !selectedUnit) return;
    
    // Calculate current arrear balance from ledger
    const arrearsVal = selectedLedger.length > 0 ? selectedLedger[selectedLedger.length - 1].balance : 0;
    
    let text = '';
    if (language === 'so') {
      if (type === 'sms') {
        text = `Kira-Xusuusin: Mudane/Marwo ${selectedTenant.name}, qaybta ${selectedUnit.unitNumber} hoos timaada ${selectedProperty?.name}. Waxaa kiradii kuu dhiman $${arrearsVal}. Fadlan ku soo dir EVC Plus/Zaad ama xafiiska naga soo gaarsii. Mahadsanid.`;
      } else {
        text = `Asc Mudane/Marwo ${selectedTenant.name},\n\nKani waa xusuusin ku saabsan kirada qaybtaada *${selectedUnit.unitNumber}* ee dhismaha *${selectedProperty?.name}*.\nHaraaga deynta kirada ee May 2026 waa *$${arrearsVal}*.\n\nFadlan ku soo bixi EVC Plus koodka la isku raacay ama Zaad, waxaadna kala soo bixi kartaa warqadaada rasiidka maamulka.\n\nWaad ku mahadsantahay wada shaqeyntaada.\n*RentSom Pro*`;
      }
    } else {
      if (type === 'sms') {
        text = `Rent Reminder: Dear ${selectedTenant.name} (Unit ${selectedUnit.unitNumber} is due). Arrears balance is $${arrearsVal}. Please remit payment via EVC Plus or bank transfer. Thank you, RentSom.`;
      } else {
        text = `Hello ${selectedTenant.name},\n\nThis is a friendly rent reminder for Unit *${selectedUnit.unitNumber}* at *${selectedProperty?.name}*.\nYour outstanding rental balance is *$${arrearsVal}*.\n\nPlease complete your payment via EVC Plus, Zaad, or Direct Bank transfer. You can download your official receipt immediately once processed.\n\nBest regards,\nProperty Management Team`;
      }
    }

    navigator.clipboard.writeText(text);
    setCopiedRemType(type);
    setTimeout(() => setCopiedRemType(null), 2500);
  };

  // Export Statement CSV Mock
  const exportStatementCSV = () => {
    if (!selectedTenant) return;
    let csv = 'Date,Description,Type,Amount Charge/Payment,Running Balance\n';
    selectedLedger.forEach(le => {
      csv += `"${new Date(le.date).toLocaleDateString()}","${le.notes}","${le.type}",${le.amount},${le.balance}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `rentsom_statement_${selectedTenant.name.replace(/\s+/g, '_')}.csv`);
    a.click();
  };

  // Filter tenants
  const filteredTenants = tenants.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.phone.includes(searchQuery) ||
      t.idReference.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesProp = filterPropertyId === 'All' || t.propertyId === filterPropertyId;
    const matchesStatus = t.status === filterStatus;
    
    return matchesSearch && matchesProp && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-left">
      
      {/* Tab Header Controls */}
      {!selectedTenantId ? (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="h-5.5 w-5.5 text-emerald-600" />
              <span>{t('tenants')} ({filteredTenants.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {language === 'so' ? 'Halkan ka maamul macmiil kasta, heshiisyada, iyo xaashida xisaabaadka.' : 'Manage active tenant profiles, print accounts statements, and dispatch billing reminders.'}
            </p>
          </div>

          <button
            onClick={() => {
              // Prepopulate first property with vacant units if any
              const matchedProp = properties[0]?.id || '';
              setSelPropId(matchedProp);
              setShowAddTenantModal(true);
            }}
            id="register-tenant-trigger"
            className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>{t('addTenantTitle')}</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSelectedTenantId(null)}
            className="text-xs font-bold text-slate-500 hover:text-emerald-650 cursor-pointer flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl transition"
          >
            &larr; {language === 'so' ? 'Kaga noqo Kiraystayaasha' : 'Back to Tenants'}
          </button>
          <span className="text-slate-400">/</span>
          <span className="text-xs text-slate-650 font-black dark:text-white truncate max-w-[200px]" id="tenant-slug">{selectedTenant?.name}</span>
        </div>
      )}

      {/* Primary List Panel */}
      {!selectedTenantId ? (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="tenant-search-input"
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50/50 dark:bg-slate-950 pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-2">
              <select
                id="tenant-prop-filter"
                value={filterPropertyId}
                onChange={(e) => setFilterPropertyId(e.target.value)}
                className="bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-350 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">{t('filterAll')}</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              <select
                id="tenant-status-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-350 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Active">{language === 'so' ? 'Heshiis Dhaqdhaqaaqa' : 'Active leases'}</option>
                <option value="Past">{language === 'so' ? 'Heshiis Hore' : 'Past leases'}</option>
              </select>
            </div>
          </div>

          {/* Tenants mobile responsive table layout */}
          {filteredTenants.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-12 text-center rounded-2xl shadow-xs">
              <Users className="h-9 w-9 text-slate-355 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-450">{language === 'so' ? 'Laguma helin wax kiraystayaal ah doorashadan.' : 'No active renters match your selection parameters.'}</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-55 dark:bg-slate-950/80 border-b border-slate-150/70 dark:border-slate-800 text-slate-500 font-extrabold uppercase tracking-tight">
                    <tr>
                      <th className="p-4">{t('tenantName')}</th>
                      <th className="p-4">{t('propertyName')}</th>
                      <th className="p-4">{t('phone')}</th>
                      <th className="p-4">{t('runningBalance')}</th>
                      <th className="p-4 text-right">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-semibold">
                    {filteredTenants.map(tenant => {
                      const u = units.find(unit => unit.id === tenant.unitId);
                      const prop = properties.find(p => p.id === tenant.propertyId);
                      
                      // Calculate balance
                      const tLedgers = ledgerEntries.filter(le => le.tenantId === tenant.id);
                      const oBalance = tLedgers.length > 0 ? tLedgers[tLedgers.length - 1].balance : 0;

                      return (
                        <tr 
                          key={tenant.id} 
                          id={`tenant-row-${tenant.id}`}
                          className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 transition cursor-pointer"
                          onClick={() => setSelectedTenantId(tenant.id)}
                        >
                          <td className="p-4 flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold">
                              {tenant.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-extrabold text-slate-850 dark:text-white">{tenant.name}</div>
                              <span className="text-[10px] text-slate-400">ID: {tenant.idReference || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>{prop?.name}</div>
                            <span className="text-[10px] text-slate-550 dark:text-slate-450 font-black uppercase text-emerald-600 block">{u?.unitNumber}</span>
                          </td>
                          <td className="p-4">{tenant.phone}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-black ${
                              oBalance > 0 
                                ? 'bg-red-50 dark:bg-red-950/20 text-red-650' 
                                : 'bg-emerald-105 bg-emerald-50 text-emerald-700'
                            }`}>
                              ${oBalance}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTenantId(tenant.id);
                              }}
                              className="py-1 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white rounded text-[10px] uppercase font-bold transition"
                            >
                              Statement
                            </button>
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
      ) : (
        /* Detailed Tenant Ledger & Profile View */
        <div className="space-y-6">
          
          {/* Tenant profile hero card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Primary tenant contact */}
            <div className="space-y-3.5 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-850 pb-4 md:pb-0 md:pr-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 rounded-full flex items-center justify-center text-xl font-bold">
                  {selectedTenant!.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white" id="tenant-slug-name">{selectedTenant!.name}</h3>
                  <p className="text-xs text-slate-400 font-semibold">{selectedTenant!.phone}</p>
                </div>
              </div>
              
              <div className="space-y-1.5 text-xs font-semibold">
                <p className="text-slate-400 uppercase text-[9px] font-bold">Passport / Nat ID Ref</p>
                <p className="text-slate-800 dark:text-slate-200">{selectedTenant!.idReference || 'None Provided'}</p>
                <p className="text-slate-400 uppercase text-[9px] font-bold mt-1">{t('emergencyContact')}</p>
                <p className="text-slate-800 dark:text-slate-200">{selectedTenant!.emergencyContactName} ({selectedTenant!.emergencyContactPhone})</p>
              </div>
            </div>

            {/* Lease Parameters */}
            <div className="space-y-2 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-850 pb-4 md:pb-0 md:pr-4 text-xs font-semibold">
              <p className="text-slate-405 text-slate-405 uppercase text-[9px] font-bold">{t('propertyName')}</p>
              <h4 className="text-[13px] font-black text-slate-805 dark:text-white">{selectedProperty?.name}</h4>
              
              <div className="grid grid-cols-2 gap-2 pt-1 border-y border-slate-55 dark:border-slate-850 py-2">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-bold">{t('unitNumber')}</span>
                  <p className="text-xs font-extrabold text-emerald-600 block">{selectedUnit?.unitNumber}</p>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-bold">{t('rentAmount')}</span>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-350">${selectedUnit?.rentAmount}/mo</p>
                </div>
              </div>

              <div className="pt-1.5 space-y-0.5">
                <p className="text-[9px] text-slate-405 uppercase font-bold">Lease Duration</p>
                <p className="text-slate-500 dark:text-slate-400">{selectedTenant!.leaseStartDate} to {selectedTenant!.leaseEndDate}</p>
              </div>
            </div>

            {/* Quick Balance & Statement exports */}
            <div className="flex flex-col justify-between py-1">
              <div className="text-left space-y-1 bg-slate-50 dark:bg-slate-950/20 p-3.5 rounded-xl border border-slate-150/70 dark:border-indigo-950/20">
                <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide block">{t('arrears')}</span>
                <h3 className="text-3xl font-black text-red-650 tracking-tight" id="active-tenant-balance">
                  ${selectedLedger.length > 0 ? selectedLedger[selectedLedger.length - 1].balance : 0}
                </h3>
              </div>

              <div className="flex gap-2 mt-4 md:mt-0">
                <button
                  onClick={() => openPaymentModal(selectedTenant!.id)}
                  id="tenant-direct-record-pay"
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition text-center cursor-pointer"
                >
                  {t('recordPaymentTitle')}
                </button>
                <button
                  onClick={exportStatementCSV}
                  className="p-2 border border-slate-205 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Ledger History and Notifications messaging */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Ledger statement logs (Left 2 cols) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                  <FileText className="h-4.5 w-4.5 text-emerald-600" />
                  <span>{t('ledger')}</span>
                </h3>
                
                <span className="text-[10px] text-slate-400 font-extrabold uppercase">{language === 'so' ? 'Dhammaan faahfaahinta xisaabta' : 'Full billing transparency'}</span>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-804 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-55 dark:bg-slate-950/80 border-b border-slate-150/70 dark:border-slate-800 text-slate-500 font-extrabold uppercase tracking-tight">
                      <tr>
                        <th className="p-3.5">{t('date')}</th>
                        <th className="p-3.5">{language === 'so' ? 'Nooca Diiwaanka' : 'Charge / Credit Type'}</th>
                        <th className="p-3.5">{t('amount')}</th>
                        <th className="p-3.5 pr-4 text-right">{t('runningBalance')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-855 font-semibold">
                      {selectedLedger.map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition">
                          <td className="p-3.5">
                            <div>{new Date(entry.date).toLocaleDateString()}</div>
                            <span className="text-[10px] text-slate-405 font-bold">{entry.notes}</span>
                          </td>
                          <td className="p-3.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              entry.type === 'Rent Charge' || entry.type === 'Deposit Charge'
                                ? 'bg-amber-50 dark:bg-amber-955/20 text-amber-700' 
                                : 'bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700'
                            }`}>
                              {entry.type === 'Rent Charge' ? 'Kirada bisha' : entry.type === 'Deposit Charge' ? 'Cammaanad' : 'Lacag Qabasho'}
                            </span>
                          </td>
                          <td className="p-3.5 font-bold">
                            <span className={entry.amount > 0 ? 'text-red-550' : 'text-emerald-700'}>
                              {entry.amount > 0 ? `+$${entry.amount}` : `-$${Math.abs(entry.amount)}`}
                            </span>
                          </td>
                          <td className="p-3.5 pr-4 text-right font-black text-slate-900 dark:text-white">
                            ${entry.balance}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Messaging templates & copying drawer */}
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                <MessageSquare className="h-4.5 w-4.5 text-emerald-600" />
                <span>{t('reminderButton')}</span>
              </h3>

              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                <p className="text-[11px] text-slate-450 dark:text-slate-500 font-medium leading-relaxed">
                  {language === 'so' 
                    ? 'Dooro mid walba oo farriimaha ka mid ah si aad ugu dirto WhatsApp-ka macmiilka ama fariin gaaban oo SMS ah.' 
                    : 'Dispatch template remittances with localized arrears summaries directly via WhatsApp or mobile SMS.'}
                </p>

                {/* WhatsApp ReadyText */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-emerald-50 dark:bg-emerald-950/20 p-1.5 px-3 rounded-lg border border-emerald-100/40 text-emerald-800 dark:text-emerald-400 font-bold uppercase text-[9px] tracking-wide">
                    <span>{t('whatsappText')}</span>
                    <button
                      onClick={() => copyReminderTemplate('whatsapp')}
                      id="copy-whatsapp-reminder"
                      className="flex items-center gap-1 hover:underline text-[10px]"
                    >
                      {copiedRemType === 'whatsapp' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedRemType === 'whatsapp' ? t('copiedMsg') : t('copyReminder')}</span>
                    </button>
                  </div>
                  
                  <div className="bg-slate-55 dark:bg-slate-950/40 p-3 rounded-xl text-[11px] text-slate-650 dark:text-slate-400 leading-relaxed font-semibold italic text-left select-all whitespace-pre-line border border-slate-100 dark:border-slate-850">
                    {language === 'so' 
                      ? `Asc ${selectedTenant!.name},\nKani waa xusuusin ku saabsan kirada qaybtaada *${selectedUnit?.unitNumber}*...\nHaraaga deynta kirada waa *$${selectedLedger.length > 0 ? selectedLedger[selectedLedger.length - 1].balance : 0}*.`
                      : `Hello ${selectedTenant!.name},\nThis is a friendly rent reminder for Unit *${selectedUnit?.unitNumber}*...\nYour outstanding balance is *$${selectedLedger.length > 0 ? selectedLedger[selectedLedger.length - 1].balance : 0}*.`
                    }
                  </div>
                </div>

                {/* SMS ready text */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-indigo-50 dark:bg-indigo-950/20 p-1.5 px-3 rounded-lg border border-indigo-150/40 text-indigo-805 dark:text-indigo-400 font-bold uppercase text-[9px] tracking-wide">
                    <span>{t('smsText')}</span>
                    <button
                      onClick={() => copyReminderTemplate('sms')}
                      id="copy-sms-reminder"
                      className="flex items-center gap-1 hover:underline text-[10px]"
                    >
                      {copiedRemType === 'sms' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedRemType === 'sms' ? t('copiedMsg') : t('copyReminder')}</span>
                    </button>
                  </div>
                  
                  <div className="bg-slate-55 dark:bg-slate-950/40 p-3 rounded-xl text-[11px] text-slate-650 dark:text-slate-400 leading-normal font-semibold italic text-left select-all border border-slate-100 dark:border-slate-850">
                    {language === 'so'
                      ? `Kira-Xusuusin: Mudane/Marwo ${selectedTenant!.name}. Waxaa kiradii kuu dhiman $${selectedLedger.length > 0 ? selectedLedger[selectedLedger.length - 1].balance : 0}.`
                      : `Rent Reminder: Dear ${selectedTenant!.name}. Outstanding balance is $${selectedLedger.length > 0 ? selectedLedger[selectedLedger.length - 1].balance : 0}.`
                    }
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* Add Tenant & Lease Modal */}
      {showAddTenantModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 text-left space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2.5">
              {t('addTenantTitle')}
            </h3>

            <form onSubmit={handleRegisterTenant} className="space-y-4 shadow-none">
              
              {/* Primary Personal Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('tenantName')}*</label>
                  <input
                    id="modal-tenant-name"
                    type="text"
                    required
                    placeholder="e.g. Fardowsa Maxamed Nuur"
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('phone')}*</label>
                  <input
                    id="modal-tenant-phone"
                    type="tel"
                    required
                    placeholder="e.g. +252 61 555 7788"
                    value={tenantPhone}
                    onChange={(e) => setTenantPhone(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              {/* National ID & Property Attachments */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('idReference')}</label>
                  <input
                    id="modal-tenant-id"
                    type="text"
                    placeholder="e.g. NID-849382-MOG"
                    value={tenantIdRef}
                    onChange={(e) => setTenantIdRef(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('propertyName')}*</label>
                  <select
                    id="modal-tenant-property"
                    required
                    value={selPropId}
                    onChange={(e) => {
                      setSelPropId(e.target.value);
                      setSelUnitId(''); // Clear selected unit as property changed
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="">{language === 'so' ? 'Dooro Guri...' : 'Select Property...'}</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic Vacant Unit Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">
                  {language === 'so' ? 'Xulo Qayb Bannaan' : 'Select Vacant Unit'}*
                </label>
                <select
                  id="modal-tenant-unit"
                  required
                  disabled={!selPropId}
                  value={selUnitId}
                  onChange={(e) => setSelUnitId(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs disabled:opacity-50"
                >
                  <option value="">
                    {!selPropId 
                      ? (language === 'so' ? 'Fadlan horey u xulo dhismaha dheereynta' : 'Please select property first') 
                      : (language === 'so' ? 'Dooro Qayb Bannaan...' : 'Select Vacant Unit...')
                    }
                  </option>
                  {availableUnitsForForm.map(unit => (
                    <option key={unit.id} value={unit.id}>
                      {unit.unitNumber} (${unit.rentAmount}/mo - Deposit: ${unit.depositAmount})
                    </option>
                  ))}
                </select>
              </div>

              {/* Lease Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('leaseStart')}*</label>
                  <input
                    id="modal-tenant-start"
                    type="date"
                    required
                    value={leaseStart}
                    onChange={(e) => setLeaseStart(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('leaseEnd')}*</label>
                  <input
                    id="modal-tenant-end"
                    type="date"
                    required
                    value={leaseEnd}
                    onChange={(e) => setLeaseEnd(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              {/* Emergency details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-850 pt-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{language === 'so' ? 'Ehelka Gurmadka' : 'Emergency Contact Name'}</label>
                  <input
                    id="modal-tenant-emergency"
                    type="text"
                    placeholder="Walaal / Ehel dhow"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{language === 'so' ? 'Taleefanka Ehelka' : 'Emergency Phone'}</label>
                  <input
                    id="modal-tenant-emergency-phone"
                    type="tel"
                    placeholder="+252 61..."
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-750 dark:text-slate-300 uppercase tracking-wide">{t('notes')}</label>
                <textarea
                  id="modal-tenant-notes"
                  rows={2}
                  placeholder="Additional details, trade records..."
                  value={tenantNotes}
                  onChange={(e) => setTenantNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-105 border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddTenantModal(false)}
                  className="py-2 px-4 border border-slate-205 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-55 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('cancelButton')}
                </button>
                <button
                  type="submit"
                  id="submit-register-tenant"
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
