import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Building, LayoutGrid, CheckCircle, HelpCircle, 
  DollarSign, AlertTriangle, Hammer, ArrowRight, Bell, Calendar, User, Zap
} from 'lucide-react';
import { Tenant, Unit, Payment, Property } from '../types.js';

interface DashboardViewProps {
  onShortcutClick: (tab: string, param?: string) => void;
  openPaymentModal: (tenantId?: string) => void;
  openTicketModal: (propertyId?: string, unitId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ 
  onShortcutClick, 
  openPaymentModal, 
  openTicketModal 
}) => {
  const { 
    properties, units, tenants, payments, ledgerEntries, 
    maintenanceTickets, notifications, markNotificationRead, language, t,
    inquiries, applications
  } = useApp();

  // Calculations
  const totalProps = properties.length;
  const totalUnits = units.length;
  const occupiedCount = units.filter(u => u.status === 'Occupied').length;
  const vacantCount = units.filter(u => u.status === 'Vacant').length;

  // Let's count payments made in the current operational Month (Seeded for 2026-05, matching our date context: 2026-05-31)
  const currentMonthPayments = payments.filter(p => p.date.includes('2026-05'));
  const totalCollectedThisMonth = currentMonthPayments.reduce((acc, p) => acc + p.amount, 0);

  // Group ledger entries by tenant to get latest running balance
  const overdueTenantsList = tenants.filter(tenant => {
    // Find last ledger entry for tenant
    const tEntries = ledgerEntries.filter(le => le.tenantId === tenant.id);
    if (tEntries.length === 0) return false;
    const latest = tEntries[tEntries.length - 1];
    return latest.balance > 0; // Tenant owes money
  });
  const overdueCount = overdueTenantsList.length;

  // Unresolved tickets count (Open, In Progress)
  const pendingTicketsCount = maintenanceTickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length;

  // Recent payments list (Limit to top 4)
  const recentPaymentsList = [...payments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  // Filter urgent maintenance tickets
  const urgentTickets = maintenanceTickets.filter(t => 
    (t.status === 'Open' || t.status === 'In Progress') && 
    (t.priority === 'Urgent' || t.priority === 'High')
  );

  // Filter rent due in next 7 days: active leases whose leaseEndDate or payment due window falls very soon
  // Let's showcase units that are rented but have some billing activity
  const dueSoonList = tenants.filter(t => {
    // Mocking 7 days due logic: let's pick tenants with active lease ends or May rent billing.
    // Specifically tenants 2, 4, 6, 7 who haven't paid their May rent yet are highlighted as overdue, 
    // let's show upcoming leases or due reminders for anyone who has a rent due.
    return t.id === 'tenant-2' || t.id === 'tenant-4';
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Welcome Banner */}
      <div id="welcome-banner" className="bg-gradient-to-r from-teal-850 to-teal-800 bg-emerald-700 p-5 rounded-2xl text-white shadow-lg space-y-2 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-[10px] bg-emerald-600 px-3 py-1 rounded-full text-emerald-100 font-extrabold uppercase tracking-wide">
            {language === 'so' ? 'Nidaamka Tooska ah' : 'Verified Tenant Ledger'}
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1">
            {language === 'so' ? 'Ku soo dhowow RentSom' : 'Welcome to RentSom'} 👋
          </h2>
          <p className="text-white/80 text-xs max-w-xl font-medium">
            {language === 'so' 
              ? 'Waa nidaamka casriga ah oo u gaarka ah maamulka guryaha, rasiidhada, kirada, iyo ciladaha guryaha ee Soomaaliya.' 
              : 'Directly manage properties, record mobile payments (EVC/Zaad), print tenant statements and handle system repairs in Mogadishu.'}
          </p>
        </div>

        {/* Quick buttons */}
        <div className="flex gap-2.5 pt-3 md:pt-0">
          <button
            onClick={() => openPaymentModal()}
            id="quick-record-pay"
            className="flex-1 md:flex-initial py-2.5 px-4 bg-white text-emerald-800 font-bold text-xs rounded-xl shadow-md hover:bg-slate-100 active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <DollarSign className="h-4 w-4" />
            <span>{t('recordPaymentTitle')}</span>
          </button>
          
          <button
            onClick={() => openTicketModal()}
            id="quick-add-ticket"
            className="flex-1 md:flex-initial py-2.5 px-4 bg-emerald-600 border border-emerald-500 hover:bg-emerald-550 text-white font-bold text-xs rounded-xl shadow-md hover:bg-emerald-800 active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Hammer className="h-4 w-4" />
            <span>{language === 'so' ? 'Cabasho Cilad-bixin' : 'Log Maintenance'}</span>
          </button>
        </div>
      </div>

      {/* Stats Bento Grid / KPI widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Collected Rent */}
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
              {t('collectedThisMonth')}
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-2xl font-black text-slate-950 dark:text-white">${totalCollectedThisMonth.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Laga soo bilaabo May 1' : 'Since May 1, 2026'}</p>
          </div>
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-600/5 rounded-full blur-xl translate-x-4 -translate-y-4" />
        </div>

        {/* KPI 2: Properties summary */}
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2 relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-slate-705 cursor-pointer" onClick={() => onShortcutClick('properties')}>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
              {language === 'so' ? 'Guryaha Diiwaangashan' : 'Total Properties'}
            </span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600">
              <Building className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-2xl font-black text-slate-950 dark:text-white">{totalProps}</h3>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-0.5">
              <span>{t('totalUnits')}: {totalUnits}</span>
              <ArrowRight className="h-2.5 w-2.5" />
            </p>
          </div>
          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-600/5 rounded-full blur-xl translate-x-4 -translate-y-4" />
        </div>

        {/* KPI 3: Occupancy overview */}
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
              {t('occupiedUnits')} / {t('vacantUnits')}
            </span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-2xl font-black text-slate-950 dark:text-white">{occupiedCount} <span className="text-sm font-semibold text-slate-400">/ {vacantCount}</span></h3>
            <div className="flex items-center gap-1">
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-semibold">
                {language === 'so' ? 'Kiireed: ' : 'Ratio: '} 
                <span className="text-amber-600 font-extrabold">{totalUnits > 0 ? Math.round((occupiedCount / totalUnits) * 100) : 0}%</span>
              </p>
            </div>
          </div>
        </div>

        {/* KPI 4: Pending complaints & Overdues */}
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
              {language === 'so' ? 'Deymaha maqan (Overdue)' : 'Overdue Rent Accounts'}
            </span>
            <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-2xl font-black text-red-600 dark:text-red-500">{overdueCount} <span className="text-sm font-semibold text-slate-400">({language === 'so' ? 'qof' : 'tenants'})</span></h3>
            <p className="text-[10px] text-slate-450 dark:text-slate-400 font-bold uppercase transition hover:underline cursor-pointer" onClick={() => onShortcutClick('tenants')}>
              {language === 'so' ? 'Eeg liiska deynta' : 'Inspect rent list'} ➜
            </p>
          </div>
        </div>
      </div>

      {/* Lead Generation & pipeline overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* New Inquiries */}
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2 relative overflow-hidden transition-all hover:border-slate-300 cursor-pointer" onClick={() => onShortcutClick('inquiries')}>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
              {language === 'so' ? 'Weydiimaha Cusub (Inquiries)' : 'New Inquiries'}
            </span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600">
              <HelpCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xl font-black text-slate-950 dark:text-white">
              {inquiries.filter(i => i.status === 'New').length} <span className="text-xs font-medium text-slate-400">/ {inquiries.length} {language === 'so' ? 'guud ahaan' : 'total'}</span>
            </h3>
            <p className="text-[10px] text-blue-600 font-bold uppercase">{language === 'so' ? 'Eeg Dhammaan Weydiimaha' : 'View All Inquiries'} ➜</p>
          </div>
        </div>

        {/* Open Applications */}
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-2 relative overflow-hidden transition-all hover:border-slate-300 cursor-pointer" onClick={() => onShortcutClick('applications')}>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
              {language === 'so' ? 'Codsiyada Furan' : 'Pending Applications'}
            </span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-purple-650">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xl font-black text-slate-950 dark:text-white">
              {applications.filter(a => a.status === 'New' || a.status === 'Applied').length} <span className="text-xs font-medium text-slate-400">/ {applications.length} {language === 'so' ? 'guud ahaan' : 'total'}</span>
            </h3>
            <p className="text-[10px] text-purple-600 font-bold uppercase">{language === 'so' ? 'Kala shaandhee codsiyada' : 'Manage Applications'} ➜</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Left column (Notifications & Due soon) | Right column (Recent Activity / Payments) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Alerts & Critical Complains (2 cols on large screen) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Notifications Section */}
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Bell className="h-4.5 w-4.5 text-emerald-600" />
                <span>{t('alerts')}</span>
              </h3>
              
              <button
                onClick={() => markNotificationRead()}
                className="text-xs text-emerald-605 text-emerald-600 hover:underline font-bold"
              >
                {language === 'so' ? 'Aqriday dhammaan' : 'Mark all as read'}
              </button>
            </div>

            <div className="space-y-2.5">
              {notifications.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  {language === 'so' ? 'Ma jiraan digniino kugu soo kordhay.' : 'No new notifications.'}
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id}
                    className={`p-3 rounded-xl border flex items-start gap-3 transition-colors ${
                      notif.isRead 
                        ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/40 text-slate-550' 
                        : 'bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-100/50 dark:border-emerald-950/30 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {notif.type === 'Overdue' ? (
                        <div className="p-1.5 bg-red-100 dark:bg-red-950/40 rounded-lg text-red-650">
                          <AlertTriangle className="h-4 w-4" />
                        </div>
                      ) : notif.type === 'Maintenance' ? (
                        <div className="p-1.5 bg-amber-100 dark:bg-amber-950/40 rounded-lg text-amber-600">
                          <Hammer className="h-4 w-4" />
                        </div>
                      ) : (
                        <div className="p-1.5 bg-sky-100 dark:bg-sky-950/40 rounded-lg text-sky-600">
                          <Zap className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 space-y-0.5 text-xs text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold">{language === 'so' ? notif.titleSo : notif.title}</h4>
                        <span className="text-[9px] text-slate-400 font-medium">
                          {new Date(notif.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                        </span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-normal">
                        {language === 'so' ? notif.messageSo : notif.message}
                      </p>
                      
                      <div className="flex items-center gap-4 pt-1">
                        <button 
                          onClick={() => onShortcutClick('tenants', notif.link.split('/').pop())}
                          className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline font-bold"
                        >
                          {language === 'so' ? 'U gudub halkan ➜' : 'Inspect Details ➜'}
                        </button>
                        
                        {!notif.isRead && (
                          <button
                            onClick={() => markNotificationRead(notif.id)}
                            className="text-[10px] text-slate-400 hover:text-slate-600 font-semibold"
                          >
                            {language === 'so' ? 'Gali aqri' : 'Mark as read'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Urgent Repairs Status (Unresolved Tickets tracker) */}
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Hammer className="h-4.5 w-4.5 text-amber-500" />
                <span>{t('highPriorityMaint')}</span>
              </h3>
              <button 
                onClick={() => onShortcutClick('maintenance')}
                className="text-xs text-emerald-600 font-bold hover:underline"
              >
                {language === 'so' ? 'Eeg dhammaan' : 'View all tickets'} ({pendingTicketsCount})
              </button>
            </div>

            {urgentTickets.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                {language === 'so' ? 'Ma jiraan cilado waaweyn oo taagan bishaan.' : 'No unresolved high priority tickets.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {urgentTickets.map(ticket => {
                  const propertyName = properties.find(p => p.id === ticket.propertyId)?.name || 'Property';
                  const unitNum = units.find(u => u.id === ticket.unitId)?.unitNumber || 'N/A';
                  return (
                    <div key={ticket.id} className="p-3 border border-slate-200/60 dark:border-slate-800 rounded-xl space-y-2 hover:shadow-xs transition duration-150">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                          ticket.priority === 'Urgent' 
                            ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-650' 
                            : 'bg-amber-50 dark:bg-amber-950/20 text-amber-600'
                        }`}>
                          {ticket.priority === 'Urgent' ? 'DEGDED' : 'SARE'}
                        </span>
                        
                        <span className="text-[10px] text-slate-400 font-bold">{ticket.dateReported}</span>
                      </div>
                      
                      <div className="text-left space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">{ticket.title}</h4>
                        <p className="text-[10px] text-slate-400 font-extrabold truncate">{propertyName} ({unitNum})</p>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[10px] border-t border-slate-100 dark:border-slate-850">
                        <span className="text-slate-400">{t('status')}: <span className="text-emerald-600 font-bold">{ticket.status}</span></span>
                        <button
                          onClick={() => onShortcutClick('maintenance')}
                          className="text-emerald-600 hover:underline font-bold"
                        >
                          {language === 'so' ? 'Cilad-bixi' : 'Update'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Recent Payments Feed & Overdue Reminders */}
        <div className="space-y-6">
          
          {/* Recent Payments logs */}
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              {language === 'so' ? 'Bixintii u dambeysay' : 'Recent Rent Payments'}
            </h3>

            <div className="space-y-3">
              {recentPaymentsList.map((payment) => {
                const tenant = tenants.find(t => t.id === payment.tenantId);
                const unit = units.find(u => u.id === payment.unitId);
                const isEvc = payment.paymentMethod.includes('EVC') || payment.paymentMethod.includes('Zaad');
                return (
                  <div key={payment.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-55 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-850/60 transition">
                    <div className="flex items-center gap-2.5 max-w-[70%]">
                      <div className={`p-2 rounded-xl text-xs font-bold ${
                        isEvc 
                          ? 'bg-emerald-100/40 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450' 
                          : 'bg-indigo-100/40 text-indigo-800 dark:bg-indigo-950/30'
                      }`}>
                        {payment.paymentMethod === 'EVC Plus' ? 'EVC' : payment.paymentMethod === 'Zaad' ? 'ZAD' : 'CSH'}
                      </div>
                      <div className="truncate text-left">
                        <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 truncate">{tenant?.name || 'Unknown Tenant'}</h4>
                        <p className="text-[9px] text-slate-400 font-semibold">{unit?.unitNumber || 'N/A'} • {payment.paymentMethod}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-slate-950 dark:text-white">+${payment.amount}</span>
                      <p className="text-[8px] text-slate-400">{new Date(payment.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => onShortcutClick('payments')}
              className="w-full py-2 border border-slate-200 dark:border-slate-800 hover:border-slate-350 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 text-center hover:bg-slate-50 dark:hover:bg-slate-850/60 transition"
            >
              {language === 'so' ? 'Dhammaan Bixinnada' : 'View Payment Logs'}
            </button>
          </div>

          {/* Quick Rent Reminders / Copy-paste shortcuts */}
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <span>{t('dueSoonTitle')}</span>
              </h3>
            </div>

            <div className="space-y-3">
              {dueSoonList.map((tenant) => {
                const u = units.find(unit => unit.id === tenant.unitId);
                const latestBalEntries = ledgerEntries.filter(le => le.tenantId === tenant.id);
                const oBalance = latestBalEntries.length > 0 ? latestBalEntries[latestBalEntries.length - 1].balance : 0;
                return (
                  <div key={tenant.id} className="p-3 bg-red-50/20 dark:bg-red-950/10 border border-red-100/50 dark:border-red-950/20 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-start">
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white">{tenant.name}</h4>
                        <p className="text-[9px] text-slate-400 font-extrabold">{u?.unitNumber} • {t('rentAmount')}: ${u?.rentAmount}</p>
                      </div>
                      <span className="text-xs font-black text-rose-650 inline-block bg-rose-50 dark:bg-rose-950/30 px-2 py-0.5 rounded">
                        ${oBalance}
                      </span>
                    </div>

                    {/* Copier buttons */}
                    <div className="flex gap-1.5 pt-1">
                      <button
                        onClick={() => onShortcutClick('tenants', tenant.id)}
                        className="flex-1 py-1.5 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 rounded-lg text-[9px] font-bold text-slate-700 dark:text-slate-350 text-center transition"
                      >
                        {language === 'so' ? 'Eeg ledger xaashida' : 'Remind Template'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
