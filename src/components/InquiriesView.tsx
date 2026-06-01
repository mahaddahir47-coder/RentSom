import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Building, Phone, Mail, Clock, MessageSquare, Search, 
  Plus, MoreVertical, CheckCircle2, AlertCircle, RefreshCw, Filter, User, HelpCircle, Edit3
} from 'lucide-react';
import { Inquiry, LeadStatus } from '../types.js';

export const InquiriesView: React.FC = () => {
  const { inquiries, properties, editInquiry, addInquiry, language, t, currentRole } = useApp();
  
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');

  // Modal / Add form triggers
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  // New inquiry state model
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPropId, setNewPropId] = useState('');
  const [newMessage, setNewMessage] = useState('');

  // Editing notes state
  const [editNotesText, setEditNotesText] = useState('');

  // Status list
  const statusOptions: LeadStatus[] = [
    'New', 'Contacted', 'Viewing Scheduled', 'Applied', 'Approved', 'Rejected', 'Converted'
  ];

  // Helper translations for status mapping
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

  // Check role limits
  const isReadOnly = currentRole === 'Cashier';

  // Submit Handler
  const handleCreateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone || !newPropId || !newMessage) {
      alert(language === 'so' ? 'Fadlan buuxi dhammaan qeybaha khasabka ah' : 'Please fill in all required fields');
      return;
    }

    try {
      await addInquiry({
        name: newName,
        phone: newPhone,
        email: newEmail || undefined,
        propertyId: newPropId,
        message: newMessage,
        notes: ''
      });

      // Reset
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewPropId('');
      setNewMessage('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Change Status Handler
  const handleStatusChange = async (inqId: string, newStatus: LeadStatus) => {
    try {
      await editInquiry(inqId, { status: newStatus });
      if (selectedInquiry && selectedInquiry.id === inqId) {
        setSelectedInquiry(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Follow-up Notes Handler
  const handleSaveNotes = async () => {
    if (!selectedInquiry) return;
    try {
      await editInquiry(selectedInquiry.id, { notes: editNotesText });
      setSelectedInquiry(prev => prev ? { ...prev, notes: editNotesText } : null);
      alert(language === 'so' ? 'Waa la kaydiyay!' : 'Notes saved successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // Filter inquiry records
  const filteredInquiries = inquiries.filter(inq => {
    const matchesSearch = inq.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          inq.phone.includes(searchTerm) || 
                          (inq.message || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    const matchesProp = propertyFilter === 'all' || inq.propertyId === propertyFilter;
    return matchesSearch && matchesStatus && matchesProp;
  });

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white font-serif">
            {language === 'so' ? 'Weydiimaha & Leads' : 'Inquiries & Leads'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'so' 
              ? 'Maamul dadka raba inay guryaha kireystaan kuwaas oo ka yimid bakaaraha ama baraha xiriirka.' 
              : 'Track property exploration requests and potential rental leads.'}
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full sm:w-auto py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ minHeight: '44px' }}
          >
            <Plus className="h-4 w-4" />
            <span>{language === 'so' ? 'Kordhi Weydiin' : 'Add Lead Inquiry'}</span>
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
            placeholder={language === 'so' ? 'Ku raadi magac, taleefan ama farriin...' : 'Search by name, phone or message...'}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
            style={{ minHeight: '40px' }}
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <Filter className="h-4.5 w-4.5 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            style={{ minHeight: '40px' }}
          >
            <option value="all">{language === 'so' ? 'Dhammaan Heerarka' : 'All Statuses'}</option>
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>
                {language === 'so' ? getStatusLabelSo(opt) : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 select-wrapper">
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

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInquiries.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-950 py-12 px-4 text-center border rounded-2xl text-slate-400 text-xs">
            {language === 'so' ? 'Ma jiraan weydiimo la helay.' : 'No inquiries found matching criteria.'}
          </div>
        ) : (
          filteredInquiries.map((inq) => {
            const prop = properties.find(p => p.id === inq.propertyId);
            const isLatest = inq.status === 'New';
            return (
              <div 
                key={inq.id}
                onClick={() => {
                  setSelectedInquiry(inq);
                  setEditNotesText(inq.notes || '');
                }}
                className={`bg-white dark:bg-slate-900 border p-4.5 rounded-2xl shadow-xs hover:shadow-md transition duration-150 cursor-pointer text-left relative overflow-hidden flex flex-col justify-between ${
                  isLatest 
                    ? 'border-emerald-300 dark:border-emerald-950/40 bg-emerald-50/5' 
                    : 'border-slate-100 dark:border-slate-800/80'
                }`}
              >
                {/* Ribbon for NEW */}
                {isLatest && (
                  <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl">
                    {language === 'so' ? 'CUSUB' : 'NEW'}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {inq.name}
                    </h3>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                      <Building className="h-3 w-3 shrink-0" />
                      <span className="truncate">{prop?.name || 'Property'}</span>
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850 font-medium">
                    "{inq.message}"
                  </p>

                  {/* Contact details */}
                  <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 font-semibold pt-1">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{inq.phone}</span>
                    </div>
                    {inq.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate">{inq.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3.5 mt-3.5 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{new Date(inq.date).toLocaleDateString()}</span>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                    inq.status === 'New' 
                      ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-650'
                      : inq.status === 'Contacted'
                      ? 'bg-yellow-50 dark:bg-yellow-950/35 text-yellow-650'
                      : inq.status === 'Viewing Scheduled'
                      ? 'bg-purple-50 dark:bg-purple-950/30 text-purple-600'
                      : inq.status === 'Converted'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650'
                      : 'bg-slate-100 dark:bg-slate-850 text-slate-500'
                  }`}>
                    {language === 'so' ? getStatusLabelSo(inq.status) : inq.status}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Model Popup Detail View */}
      {selectedInquiry && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden text-left flex flex-col justify-between">
            <div className="p-5 border-b border-slate-150 dark:border-slate-800/80 flex justify-between items-center bg-slate-50 dark:bg-slate-950/40">
              <div>
                <span className="text-[9px] font-black tracking-widest uppercase text-emerald-600">
                  {language === 'so' ? 'FAAHFAAHINTA WEWDIINTA' : 'INQUIRY LEAD SHEET'}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{selectedInquiry.name}</h3>
              </div>
              <button 
                onClick={() => setSelectedInquiry(null)}
                className="p-1 px-2 text-slate-400 hover:text-slate-600 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100 dark:border-slate-850 text-xs">
                <div>
                  <h4 className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">{language === 'so' ? 'Taleefanka' : 'Phone'}</h4>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5 flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    <span>{selectedInquiry.phone}</span>
                  </p>
                </div>
                <div>
                  <h4 className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">{language === 'so' ? 'Iimayl' : 'Email'}</h4>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5 flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3" />
                    <span className="truncate">{selectedInquiry.email || 'N/A'}</span>
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px] mb-1">{language === 'so' ? 'Fariinta Laga Soo Diray' : 'Client Message'}</h4>
                <p className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border text-xs text-slate-700 dark:text-slate-300 font-medium whitespace-pre-line">
                  "{selectedInquiry.message}"
                </p>
              </div>

              {/* Status Picker Operations */}
              {!isReadOnly && (
                <div className="space-y-1.5">
                  <h4 className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">{language === 'so' ? 'Wax ka baddal heerka (Status)' : 'Update Pipeline Status'}</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {statusOptions.map(st => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(selectedInquiry.id, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          selectedInquiry.status === st 
                            ? 'bg-emerald-600 text-white shadow' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {language === 'so' ? getStatusLabelSo(st) : st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Followup Notes */}
              <div className="space-y-1.5">
                <h4 className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px] flex items-center gap-1">
                  <Edit3 className="h-3 w-3" />
                  <span>{language === 'so' ? 'Ogeysiisyada Maamulaha / Xusuus-qor' : 'Follow-up / Agent Remarks'}</span>
                </h4>
                <textarea
                  value={editNotesText}
                  onChange={(e) => setEditNotesText(e.target.value)}
                  placeholder={language === 'so' ? 'Ku qor wixii dhiman halkan (tusaale: "La hadlay macmiilka wuu xiiseynayaa...")' : 'Write follow up updates here...'}
                  rows={3}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                {!isReadOnly && (
                  <button
                    onClick={handleSaveNotes}
                    className="py-1.5 px-3 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg transition"
                  >
                    {language === 'so' ? 'Kaydi Ogeysiiska' : 'Save Remarks'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Inquiry Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden text-left">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {language === 'so' ? 'Diiwaangeli Weydiin Cusub' : 'Add New Inquiry Lead'}
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-1 px-2 text-slate-400 hover:text-slate-600 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInquiry} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase text-slate-500">{language === 'so' ? 'Magaca Macmiilka *' : 'Prospect Name *'}</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Farhan Hirsi"
                  className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase text-slate-500">{language === 'so' ? 'Taleefan *' : 'Phone *'}</label>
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
                  <label className="text-[10px] font-extrabold uppercase text-slate-500">{language === 'so' ? 'Iimayl' : 'Email (Optional)'}</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="e.g. farhan@somrent.com"
                    className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase text-slate-500">{language === 'so' ? 'Dhismaha uu doonayo *' : 'Target Property *'}</label>
                <select
                  required
                  value={newPropId}
                  onChange={(e) => setNewPropId(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none"
                >
                  <option value="">{language === 'so' ? 'Dooro Dhismaha...' : 'Select Property...'}</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.location})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase text-slate-500">{language === 'so' ? 'Fariinta ama Faahfaahinta *' : 'Requirement Message *'}</label>
                <textarea
                  required
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="e.g. Seeking top floor duplex apartment, ready to pay deposit."
                  rows={3}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-650 dark:text-slate-400 font-bold text-xs rounded-xl transition"
                >
                  {t('cancelButton')}
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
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
