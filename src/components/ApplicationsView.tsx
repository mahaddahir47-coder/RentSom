import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Building, Phone, Mail, Clock, ShieldCheck, Search, DollarSign,
  Plus, ThumbsUp, ThumbsDown, UserX, UserCheck, Filter, Calendar, FileText
} from 'lucide-react';
import { RentalApplication, LeadStatus } from '../types.js';

interface ApplicationsViewProps {
  onConvertSelection?: (app: RentalApplication) => void;
}

export const ApplicationsView: React.FC<ApplicationsViewProps> = ({ onConvertSelection }) => {
  const { applications, properties, units, editApplication, addApplication, language, t, currentRole } = useApp();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');

  // Popup triggers
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedApp, setSelectedApp] = useState<RentalApplication | null>(null);

  // Form Fields
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newIdRef, setNewIdRef] = useState('');
  const [newPropId, setNewPropId] = useState('');
  const [newUnitId, setNewUnitId] = useState('');
  const [newIncome, setNewIncome] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Status mapping and translations
  const statusOptions: LeadStatus[] = [
    'New', 'Contacted', 'Viewing Scheduled', 'Applied', 'Approved', 'Rejected', 'Converted'
  ];

  const getStatusLabelSo = (status: LeadStatus) => {
    switch(status) {
      case 'New': return 'Cusub';
      case 'Contacted': return 'La xiriiray';
      case 'Viewing Scheduled': return 'Bandhig ballan';
      case 'Applied': return 'Codsaday';
      case 'Approved': return 'La ogolaaday';
      case 'Rejected': return 'La diiday';
      case 'Converted': return 'Lagu wareejiyay';
      default: return status;
    }
  };

  const isReadOnly = currentRole === 'Cashier';

  // Available units filtered by selected property
  const availablePropertyUnits = units.filter(u => u.propertyId === newPropId);

  // Submit Handler
  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone || !newPropId || !newUnitId || !newIncome) {
      alert(language === 'so' ? 'Buuxi dhammaan meelaha muhiimka ah' : 'Please fill in all required fields');
      return;
    }

    try {
      await addApplication({
        name: newName,
        phone: newPhone,
        email: newEmail || undefined,
        idReference: newIdRef || undefined,
        propertyId: newPropId,
        unitId: newUnitId,
        monthlyIncome: Number(newIncome),
        notes: newNotes
      });

      // Clear
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewIdRef('');
      setNewPropId('');
      setNewUnitId('');
      setNewIncome('');
      setNewNotes('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Change Application Status Handler
  const handleStatusChange = async (appId: string, newStatus: LeadStatus) => {
    try {
      await editApplication(appId, { status: newStatus });
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter application pipeline
  const filteredApps = applications.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.phone.includes(searchTerm) || 
                          (app.idReference || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesProp = propertyFilter === 'all' || app.propertyId === propertyFilter;
    return matchesSearch && matchesStatus && matchesProp;
  });

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white font-serif">
            {language === 'so' ? 'Codsiyada Kirada' : 'Rental Applications'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'so' 
              ? 'Waa nidaamka diiwaangelinta iyo kala shaandheynta codsiyada guryaha kahor kireynta rasmiga ah.' 
              : 'Review and transition rental tenancy candidates with background details.'}
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full sm:w-auto py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ minHeight: '44px' }}
          >
            <Plus className="h-4 w-4" />
            <span>{language === 'so' ? 'Diiwaangeli Codsi' : 'Log New Application'}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar widget */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white dark:bg-slate-900 p-3.5 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm">
        <div className="md:col-span-5 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={language === 'so' ? 'Ku raadi magac, taleefan ama baasaboor...' : 'Search applicant name, phone, passport ID...'}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
            style={{ minHeight: '40px' }}
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <Filter className="h-4.5 w-4.5 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none"
            style={{ minHeight: '40px' }}
          >
            <option value="all">{language === 'so' ? 'Dhammaan Xaaladaha' : 'All Statuses'}</option>
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>
                {language === 'so' ? getStatusLabelSo(opt) : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 block-dropdown">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            style={{ minHeight: '40px' }}
          >
            <option value="all">{language === 'so' ? 'Dhammaan Dhismayaasha' : 'All Properties'}</option>
            {properties.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredApps.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-950 py-12 px-4 text-center border rounded-2xl text-slate-400 text-xs">
            {language === 'so' ? 'Ma jiraan codsiyo la helay.' : 'No rental applications found.'}
          </div>
        ) : (
          filteredApps.map((app) => {
            const prop = properties.find(p => p.id === app.propertyId);
            const unit = units.find(u => u.id === app.unitId);
            return (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4.5 rounded-2xl shadow-xs hover:shadow-md transition duration-150 cursor-pointer text-left flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-bold text-slate-905 dark:text-white truncate">{app.name}</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">
                        {prop?.name} • Qolka {unit?.unitNumber || 'N/A'}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                      app.status === 'Approved' 
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650'
                        : app.status === 'Rejected'
                        ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-650'
                        : app.status === 'New'
                        ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600'
                        : app.status === 'Converted'
                        ? 'bg-indigo-50 dark:bg-indigo-950/25 text-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-850 text-slate-500'
                    }`}>
                      {language === 'so' ? getStatusLabelSo(app.status) : app.status}
                    </span>
                  </div>

                  {/* Financial aspect */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-55 dark:bg-slate-950/40 border text-xs">
                    <span className="text-slate-450 font-semibold">{language === 'so' ? 'Dakhliga Bishii:' : 'Monthly Income:'}</span>
                    <span className="font-extrabold text-slate-900 dark:text-emerald-450">${app.monthlyIncome}/mo</span>
                  </div>

                  {/* Contact panel */}
                  <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 font-medium">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{app.phone}</span>
                    </div>
                    {app.idReference && (
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        <span>ID: {app.idReference}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3.5 mt-3.5 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{new Date(app.date).toLocaleDateString()}</span>
                  </span>

                  {app.status === 'Approved' && onConvertSelection && !isReadOnly && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onConvertSelection(app);
                      }}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg text-[9px] uppercase tracking-wide cursor-pointer transition border border-transparent shadow"
                    >
                      {language === 'so' ? 'Guryee Tenant' : 'Convert to Tenant'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detail Window Overlay Popup */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden text-left flex flex-col justify-between">
            <div className="p-5 border-b border-rose-50/10 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-black uppercase text-emerald-600 tracking-widest">
                  {language === 'so' ? 'CODSI KA HELAY MAREHME' : 'TENANCY APPLICATION DETAILS'}
                </span>
                <h3 className="text-base font-bold text-slate-950 dark:text-white mt-1 ">{selectedApp.name}</h3>
              </div>
              <button 
                onClick={() => setSelectedApp(null)}
                className="p-1 px-2 text-slate-400 hover:text-slate-600 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100 dark:border-slate-850 text-xs font-semibold">
                <div>
                  <h4 className="text-[9px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Taleefan' : 'Phone'}</h4>
                  <p className="text-slate-900 dark:text-slate-200 mt-1 flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    <span>{selectedApp.phone}</span>
                  </p>
                </div>
                <div>
                  <h4 className="text-[9px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Doc Aqoonsi (Passport/ID)' : 'Passport ID'}</h4>
                  <p className="text-slate-900 dark:text-slate-200 mt-1 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    <span>{selectedApp.idReference || 'N/A'}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100 dark:border-slate-850 text-xs font-semibold">
                <div>
                  <h4 className="text-[9px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Dakhliga la caddeeyay' : 'Verified Earnings'}</h4>
                  <p className="text-emerald-600 font-black mt-1">${selectedApp.monthlyIncome} / bishii</p>
                </div>
                <div>
                  <h4 className="text-[9px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Dhismaha ku xiran' : 'Desired Unit'}</h4>
                  <p className="text-slate-90s text-indigo-650 dark:text-indigo-400 mt-1">
                    Qolka {units.find(u => u.id === selectedApp.unitId)?.unitNumber || selectedApp.unitId}
                  </p>
                </div>
              </div>

              {selectedApp.notes && (
                <div>
                  <h4 className="text-[9px] text-slate-450 dark:text-slate-550 font-bold uppercase mb-1">{language === 'so' ? 'Qoraallo dheeraad ah' : 'Tenant Background Info'}</h4>
                  <p className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border text-xs text-slate-700 dark:text-slate-350 whitespace-pre-line font-medium">
                    "{selectedApp.notes}"
                  </p>
                </div>
              )}

              {/* Application pipeline logic */}
              {!isReadOnly && (
                <div className="space-y-2 border-t border-slate-100 dark:border-slate-850 pt-2.5">
                  <h4 className="text-[9px] text-slate-405 dark:text-slate-505 font-bold uppercase">{language === 'so' ? 'Maamul Codsiga' : 'Decision Pipeline Operations'}</h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleStatusChange(selectedApp.id, 'Approved')}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        selectedApp.status === 'Approved' 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      <span>{language === 'so' ? 'Oggolow' : 'Approve Application'}</span>
                    </button>

                    <button
                      onClick={() => handleStatusChange(selectedApp.id, 'Rejected')}
                      className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        selectedApp.status === 'Rejected' 
                          ? 'bg-rose-600 text-white' 
                          : 'bg-rose-50 dark:bg-rose-955/20 text-rose-800 dark:text-rose-300 hover:bg-rose-100'
                      }`}
                    >
                      <ThumbsDown className="h-4 w-4" />
                      <span>{language === 'so' ? 'Diid codsiga' : 'Reject Lead'}</span>
                    </button>
                  </div>
                </div>
              )}

              {selectedApp.status === 'Approved' && onConvertSelection && !isReadOnly && (
                <div className="pt-2 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl text-xs text-center border">
                  <p className="text-[11px] text-slate-500 font-bold mb-2">
                    {language === 'so' ? 'Codsigan waa uu ogolaaday! Waxaad macmiilkan rasmiga ah uga dhigi kartaa kirayste.' : 'This application is approved! Promote them to a registered tenant.'}
                  </p>
                  <button
                    onClick={() => {
                      onConvertSelection(selectedApp);
                      setSelectedApp(null);
                    }}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl transition flex items-center justify-center gap-1 text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>{language === 'so' ? 'KIREYSTE DHIS' : 'Promote to Tenant Profile'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add application form popup modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden text-left">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/40">
              <h3 className="font-bold text-sm text-slate-950 dark:text-white">
                {language === 'so' ? 'Diiwaangeli Codsi Kireed Cusub' : 'Record New Lease Candidate'}
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-1 px-2 text-slate-400 hover:text-slate-605 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateApplication} className="p-5 space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'Magaca Codsadaha *' : 'Applicant Name *'}</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ayaan Yusuf"
                  className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'Taleefan *' : 'Phone *'}</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="e.g. +252 61..."
                    className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'ID (Passport / Ref)' : 'Passport/ID Reference'}</label>
                  <input
                    type="text"
                    value={newIdRef}
                    onChange={(e) => setNewIdRef(e.target.value)}
                    placeholder="e.g. PP-SOM-10292"
                    className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'Dhismaha Doorka Ah *' : 'Desired Property *'}</label>
                  <select
                    required
                    value={newPropId}
                    onChange={(e) => {
                      setNewPropId(e.target.value);
                      setNewUnitId(''); // Rest unit trigger selection
                    }}
                    className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                  >
                    <option value="">{language === 'so' ? 'Dooro Dhismaha...' : 'Select Property...'}</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'Qaybta Guriga (Unit) *' : 'Target Unit *'}</label>
                  <select
                    required
                    value={newUnitId}
                    disabled={!newPropId}
                    onChange={(e) => setNewUnitId(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl disabled:opacity-50"
                  >
                    <option value="">{language === 'so' ? 'Dooro Qolka...' : 'Select Unit...'}</option>
                    {availablePropertyUnits.map(u => (
                      <option key={u.id} value={u.id}>Qolka {u.unitNumber} (${u.rentAmount}/mo)</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'Dakhliga Bishii ($) *' : 'Monthly Income ($) *'}</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    required
                    value={newIncome}
                    onChange={(e) => setNewIncome(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase text-slate-400">{language === 'so' ? 'Qoraallo dheeraad ah / Background' : 'Applicant Remarks / Background'}</label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Employed at IBS Bank. Verified payslips attached to listing."
                  rows={2}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-650 dark:text-slate-400 font-bold text-xs rounded-xl"
                >
                  {t('cancelButton')}
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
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
