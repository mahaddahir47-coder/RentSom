import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Wrench, Plus, Hammer, User, Clock, CheckCircle2, 
  AlertCircle, DollarSign, Filter, ChevronRight, Activity, MessageSquare
} from 'lucide-react';
import { MaintenanceTicket, MaintenanceCategory, MaintenancePriority, MaintenanceStatus } from '../types.js';

interface MaintenanceViewProps {
  showAddTicketModal: boolean;
  setShowAddTicketModal: (show: boolean) => void;
  selectedTicketPropertyId: string | null;
  selectedTicketUnitId: string | null;
  clearTargetUnit: () => void;
}

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  showAddTicketModal,
  setShowAddTicketModal,
  selectedTicketPropertyId,
  selectedTicketUnitId,
  clearTargetUnit
}) => {
  const { 
    maintenanceTickets, properties, units, addMaintenanceTicket, updateMaintenanceTicket, language, t 
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  
  // Modals for editing/progressing
  const [selectedTicket, setSelectedTicket] = useState<MaintenanceTicket | null>(null);
  const [showProgressModal, setShowProgressModal] = useState(false);

  // Form states - addition
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketCategory, setTicketCategory] = useState<MaintenanceCategory>('Plumbing');
  const [ticketPriority, setTicketPriority] = useState<MaintenancePriority>('Medium');
  const [selPropId, setSelPropId] = useState(selectedTicketPropertyId || '');
  const [selUnitId, setSelUnitId] = useState(selectedTicketUnitId || '');
  const [ticketDesc, setTicketDesc] = useState('');
  const [assignedTech, setAssignedTech] = useState('');
  const [estCost, setEstCost] = useState('');

  // Form states - updating / comments
  const [updStatus, setUpdStatus] = useState<MaintenanceStatus>('In Progress');
  const [updFinalCost, setUpdFinalCost] = useState('');
  const [updComment, setUpdComment] = useState('');
  const [updTechName, setUpdTechName] = useState('');

  // Automatically sync form targets if preselected from unit detail
  React.useEffect(() => {
    if (selectedTicketPropertyId) setSelPropId(selectedTicketPropertyId);
    if (selectedTicketUnitId) setSelUnitId(selectedTicketUnitId);
  }, [selectedTicketPropertyId, selectedTicketUnitId]);

  const handleCreateTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketTitle || !selPropId || !selUnitId) return;

    await addMaintenanceTicket({
      title: ticketTitle,
      category: ticketCategory,
      priority: ticketPriority,
      propertyId: selPropId,
      unitId: selUnitId,
      description: ticketDesc,
      assignedTechnician: assignedTech,
      estimatedCost: Number(estCost || 0)
    });

    // Reset
    setTicketTitle('');
    setSelPropId('');
    setSelUnitId('');
    setTicketDesc('');
    setAssignedTech('');
    setEstCost('');
    clearTargetUnit();
    setShowAddTicketModal(false);
  };

  const handleProgressUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    await updateMaintenanceTicket(selectedTicket.id, {
      status: updStatus,
      comment: updComment,
      finalCost: updFinalCost ? Number(updFinalCost) : undefined,
      assignedTechnician: updTechName || undefined,
      updatedBy: 'Suleiman Omar (Manager)'
    });

    // Reset
    setUpdComment('');
    setUpdFinalCost('');
    setUpdTechName('');
    setShowProgressModal(false);
    setSelectedTicket(null);
  };

  const triggerProgressModal = (ticket: MaintenanceTicket) => {
    setSelectedTicket(ticket);
    setUpdStatus(ticket.status);
    setUpdTechName(ticket.assignedTechnician);
    setShowProgressModal(true);
  };

  // Filters
  const filteredTickets = maintenanceTickets.filter(ticket => {
    const matchesCat = categoryFilter === 'All' || ticket.category === categoryFilter;
    const matchesStat = statusFilter === 'All' || ticket.status === statusFilter;
    return matchesCat && matchesStat;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-left">
      
      {/* Header sections */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="h-5.5 w-5.5 text-emerald-600" />
            <span>{t('maintenance')} ({maintenanceTickets.length})</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {language === 'so' ? 'Halkan kala soco dhammaan cabashooyinka biyaha, korontada, iyo dayactirka dhismayaasha.' : 'Trace building repairs. Process work order updates, estimate expenses, and record staff progress.'}</p>
        </div>

        <button
          onClick={() => setShowAddTicketModal(true)}
          id="maint-ticket-trigger"
          className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>{t('addTicketTitle')}</span>
        </button>
      </div>

      {/* Control bar filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-105 border-slate-100 dark:border-slate-800">
        <div className="flex-1 flex gap-2">
          <select
            id="ticket-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 bg-slate-50/50 dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-705 dark:text-slate-300 font-bold"
          >
            <option value="All">{language === 'so' ? 'Dhammaan Nooca' : 'All Categories'}</option>
            <option value="Plumbing">Plumbing / Biyaha</option>
            <option value="Electrical">Electrical / Koronto</option>
            <option value="Structural">Structural / Dhismaha</option>
            <option value="Painting">Painting / Rinjiga</option>
            <option value="Appliance">Appliance / Qalab</option>
            <option value="Other">Other / Kale</option>
          </select>

          <select
            id="ticket-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 bg-slate-50/50 dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-705 dark:text-slate-300 font-bold"
          >
            <option value="All">{language === 'so' ? 'Heer kasta' : 'All Statuses'}</option>
            <option value="Open">{t('Open')}</option>
            <option value="In Progress">{t('In Progress')}</option>
            <option value="Resolved">{t('Resolved')}</option>
            <option value="Closed">{t('Closed')}</option>
          </select>
        </div>
      </div>

      {/* Grid of Repair cards */}
      {filteredTickets.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 py-12 text-center rounded-2xl shadow-xs">
          <Hammer className="h-8 w-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-450">{language === 'so' ? 'Ma jiraan wax cilado ah oo la gudbiyay oo ku jira noocan.' : 'No maintenance tickets match the selected categories.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTickets.map(ticket => {
            const property = properties.find(p => p.id === ticket.propertyId);
            const unit = units.find(u => u.id === ticket.unitId);
            
            return (
              <div 
                key={ticket.id}
                id={`ticket-card-${ticket.id}`}
                className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex flex-col justify-between hover:shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5 text-left">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                        ticket.priority === 'Urgent' ? 'bg-rose-50 text-rose-650 dark:bg-rose-950/20' 
                        : ticket.priority === 'High' ? 'bg-amber-50 text-amber-600 dark:bg-amber-955/20' 
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      }`}>
                        {ticket.priority}
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-850 dark:text-white mt-1.5">{ticket.title}</h4>
                      <p className="text-[10px] text-slate-400 font-extrabold">{property?.name} ({unit?.unitNumber})</p>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase shrink-0 ${
                      ticket.status === 'Open' ? 'bg-red-50 text-red-650'
                      : ticket.status === 'In Progress' ? 'bg-amber-50 text-amber-650'
                      : ticket.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-700'
                    }`}>
                      {t(ticket.status)}
                    </span>
                  </div>

                  {/* Summary Text / estimate expense stats */}
                  <p className="text-[11px]/relaxed text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                    {ticket.description}
                  </p>

                  {/* Estimates cost stats table */}
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-850 pt-3 text-[11px] font-bold">
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase tracking-tight block">Farsamo yaqaan</span>
                      <span className="text-slate-700 dark:text-slate-350 truncate block max-w-[100px]">{ticket.assignedTechnician || 'Unassigned'}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase tracking-tight block">{t('estCost')}</span>
                      <span className="text-slate-705 dark:text-slate-350">${ticket.estimatedCost}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase tracking-tight block">{t('finalCost')}</span>
                      <span className="text-slate-900 dark:text-white font-heavy">${ticket.finalCost || 0}</span>
                    </div>
                  </div>

                  {/* History Logs Updates Accordion (show if updates contain logs) */}
                  {ticket.updates.length > 0 && (
                    <div className="bg-slate-55 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850/60 max-h-[120px] overflow-y-auto space-y-2">
                      <p className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest">{language === 'so' ? 'DIIWAANKA ISBEDELKA' : 'PROGRESS LANDMARKS'}</p>
                      {ticket.updates.map((upd, index) => (
                        <div key={upd.id || index} className="text-[10px] text-left border-l-2 border-emerald-500 pl-2 space-y-0.5">
                          <p className="text-slate-500 font-bold dark:text-slate-450">{upd.comment}</p>
                          <div className="flex justify-between items-center text-[8px] text-slate-400">
                            <span>{upd.updatedBy}</span>
                            <span>{new Date(upd.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>

                <div className="pt-4 mt-4 border-t border-slate-50 dark:border-slate-850">
                  <button
                    onClick={() => triggerProgressModal(ticket)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-705 text-white rounded-lg text-[10px] font-bold text-center uppercase cursor-pointer"
                  >
                    {language === 'so' ? 'Wax ka bedel ciladaan' : 'Process Update'} &rarr;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Maintenance Ticket Modal */}
      {showAddTicketModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2.5">
              {t('addTicketTitle')}
            </h3>

            <form onSubmit={handleCreateTicketSubmit} className="space-y-4 shadow-none">
              
              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{language === 'so' ? 'Sifada cilada' : 'Trouble Title'}*</label>
                <input
                  id="modal-ticket-title"
                  type="text"
                  required
                  placeholder="e.g. Toilet Flush Broken"
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('category')}</label>
                  <select
                    id="modal-ticket-cat"
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Structural">Structural</option>
                    <option value="Painting">Painting</option>
                    <option value="Appliance">Appliance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('priority')}</label>
                  <select
                    id="modal-ticket-priority"
                    value={ticketPriority}
                    onChange={(e) => setTicketPriority(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Property & Unit link */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('propertyName')}*</label>
                  <select
                    id="modal-ticket-prop"
                    required
                    value={selPropId}
                    onChange={(e) => setSelPropId(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="">{language === 'so' ? 'Dooro Guri...' : 'Select Property...'}</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('unitNumber')}*</label>
                  <select
                    id="modal-ticket-unit"
                    required
                    disabled={!selPropId}
                    value={selUnitId}
                    onChange={(e) => setSelUnitId(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="">{language === 'so' ? 'Dooro Qol...' : 'Select Unit...'}</option>
                    {units.filter(u => u.propertyId === selPropId).map(un => (
                      <option key={un.id} value={un.id}>{un.unitNumber}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('assignedTech')}</label>
                  <input
                    id="modal-ticket-tech"
                    type="text"
                    placeholder="e.g. Keyse Saciid"
                    value={assignedTech}
                    onChange={(e) => setAssignedTech(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('estCost')} ($)</label>
                  <input
                    id="modal-ticket-cost"
                    type="number"
                    placeholder="e.g. 50"
                    value={estCost}
                    onChange={(e) => setEstCost(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-750 dark:text-slate-300 uppercase tracking-wide">{t('description')}</label>
                <textarea
                  id="modal-ticket-desc"
                  rows={2}
                  placeholder="Tell us what needs repairing..."
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-850 animate-fade-in">
                <button
                  type="button"
                  onClick={() => {
                    clearTargetUnit();
                    setShowAddTicketModal(false);
                  }}
                  className="py-2 px-4 border border-slate-205 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-55 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('cancelButton')}
                </button>
                <button
                  type="submit"
                  id="submit-maint-ticket"
                  className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('saveButton')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Process / Comment update modal */}
      {showProgressModal && selectedTicket && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2.5">
              {language === 'so' ? 'Cilad-bixi & Bedel xaaladda' : 'Log Repair Milestones'}
            </h3>

            <form onSubmit={handleProgressUpdateSubmit} className="space-y-4 shadow-none">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{t('status')}</label>
                  <select
                    id="upd-ticket-status"
                    value={updStatus}
                    onChange={(e) => setUpdStatus(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-855 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{language === 'so' ? 'Kharashka dhabta (Final)' : 'Actual Final Cost'} ($)</label>
                  <input
                    id="upd-ticket-cost"
                    type="number"
                    placeholder="e.g. 45"
                    value={updFinalCost}
                    onChange={(e) => setUpdFinalCost(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-855 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{language === 'so' ? 'Magaca Farsamoyaqaan' : 'Technician name'}</label>
                <input
                  id="upd-ticket-tech"
                  type="text"
                  placeholder="Faisal AC Repair"
                  value={updTechName}
                  onChange={(e) => setUpdTechName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-855 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-350 uppercase tracking-wide">{language === 'so' ? 'Tallo / Faahfaahin shaqaale' : 'Repair Commentary'}*</label>
                <textarea
                  id="upd-ticket-comment"
                  required
                  rows={3}
                  placeholder="Describe parts replaced or tasks resolved..."
                  value={updComment}
                  onChange={(e) => setUpdComment(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-105 border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTicket(null);
                    setShowProgressModal(false);
                  }}
                  className="py-2 px-4 border border-slate-205 dark:border-slate-805 text-slate-600 dark:text-slate-400 hover:bg-slate-55 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('cancelButton')}
                </button>
                
                <button
                  type="submit"
                  id="submit-progress-update"
                  className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {language === 'so' ? 'Ku dar diwaanka' : 'Record Progress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
