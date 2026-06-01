import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  BarChart3, Download, TrendingUp, DollarSign, 
  Percent, ArrowUpRight, ArrowDownRight, CheckCircle, PieChart, Info
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { 
    properties, units, tenants, payments, ledgerEntries, maintenanceTickets, language, t 
  } = useApp();

  // Analysis / Financial parameters
  const totalRentedUnits = units.filter(u => u.status === 'Occupied');
  const grossExpectedMonthlyRent = totalRentedUnits.reduce((acc, u) => acc + u.rentAmount, 0);

  // Sum total payments made of all time in our system
  const totalRevenueCollected = payments.reduce((acc, p) => acc + p.amount, 0);

  // Arrears total of all active tenants
  const totalOutstandingArrears = tenants.reduce((acc, tenant) => {
    const tLedgers = ledgerEntries.filter(le => le.tenantId === tenant.id);
    if (tLedgers.length === 0) return acc;
    const balance = tLedgers[tLedgers.length - 1].balance;
    return acc + (balance > 0 ? balance : 0);
  }, 0);

  // Maintenance fees (Sum final cost of resolved tickets or est cost of open tickets if final isn't set)
  const totalMaintenanceExpense = maintenanceTickets.reduce((acc, t) => {
    return acc + (t.finalCost ? t.finalCost : (t.status === 'Closed' || t.status === 'Resolved' ? t.estimatedCost : 0));
  }, 0);

  // Net Cashflow
  const netEarnings = totalRevenueCollected - totalMaintenanceExpense;

  // Occupancy rate calculation
  const occupancyPercentage = units.length > 0 
    ? Math.round((totalRentedUnits.length / units.length) * 100) 
    : 0;

  // Collection Efficiency rate (Collection / (Collection + Arrears))
  const totalBilled = totalRevenueCollected + totalOutstandingArrears;
  const collectionEfficiency = totalBilled > 0 
    ? Math.round((totalRevenueCollected / totalBilled) * 105) 
    : 100; // Capped or simulated efficiency

  // Trigger download of full finance log CSV
  const triggerFullReportDownload = () => {
    let csvContent = 'RentSom Full Financial Report\n';
    csvContent += `Generated On,${new Date().toLocaleDateString()}\n\n`;
    
    csvContent += 'FINANCIAL METRIC,VALUE\n';
    csvContent += `Gross Expected Monthly rent,$${grossExpectedMonthlyRent}\n`;
    csvContent += `Total Revenue Collected,$${totalRevenueCollected}\n`;
    csvContent += `Total Outstanding Rent Arrears,$${totalOutstandingArrears}\n`;
    csvContent += `Total Maintenance Repair Cost,$${totalMaintenanceExpense}\n`;
    csvContent += `Net Consolidated Earnings,$${netEarnings}\n\n`;

    csvContent += 'PROPERTIES REGISTRY\n';
    csvContent += 'ID,Name,Type,Location,Owner\n';
    properties.forEach(p => {
      csvContent += `"${p.id}","${p.name}","${p.type}","${p.location}","${p.owner}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `rentsom_saas_annual_report_${new Date().getFullYear()}.csv`);
    a.click();
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-left">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-5.5 w-5.5 text-emerald-600" />
            <span>{t('reports')}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {language === 'so' ? 'Halkan ka dhasho xisaabaadka dakhliga, kharashka dayactirka dhismada, iyo faaiidada saxda ah.' : 'Aggregate property insights. View collections ledger margins, occupancy trends, and export CSV tables.'}
          </p>
        </div>

        <button
          onClick={triggerFullReportDownload}
          id="export-csv-reports"
          className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-705 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Download className="h-4.5 w-4.5" />
          <span>{language === 'so' ? 'Diiwanka Excel (CSV)' : 'Export Full Report'}</span>
        </button>
      </div>

      {/* Grid of financial indicator cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* KPI: Total Collections */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center relative overflow-hidden shadow-xs">
          <div className="space-y-1 text-left">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{language === 'so' ? 'Revenue Guud' : 'Accumulated Revenue'}</span>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">${totalRevenueCollected.toLocaleString()}</h3>
            <div className="text-[10px] text-emerald-650 font-bold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" />
              <span>{language === 'so' ? 'Guud ahaan lacag qabashada' : 'Total receipts issued'}</span>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-2xl">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* KPI: Maintenance expense */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center relative overflow-hidden shadow-xs">
          <div className="space-y-1 text-left">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{language === 'so' ? 'Kharashka Dayactirka' : 'Aggregated Repairs'}</span>
            <h3 className="text-3xl font-black text-rose-650">${totalMaintenanceExpense.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-450 font-medium">{language === 'so' ? 'Cilad-bixinta May 2026' : 'Active work orders cost'}</p>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-650 rounded-2xl">
            <ArrowDownRight className="h-5 w-5" />
          </div>
        </div>

        {/* KPI: Net Profit Cashflow */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-105 border-slate-100 dark:border-slate-800/80 flex justify-between items-center relative overflow-hidden shadow-xs">
          <div className="space-y-1 text-left">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{language === 'so' ? 'Dakhliga Sifaysan' : 'Net Revenue Ledger'}</span>
            <h3 className="text-3xl font-black text-indigo-650 dark:text-indigo-405">${netEarnings.toLocaleString()}</h3>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase">{language === 'so' ? 'Kharash la jaraay' : 'Deductions factored'}</p>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded-2xl">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Charts & Graphical insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Occupancy circular rate visualizer */}
        <div className="bg-white dark:bg-slate-900 p-5 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-center flex flex-col justify-between items-center">
          <div className="w-full text-left">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">{language === 'so' ? 'Xaaladda deegaamaysiga' : 'Occupancy KPI Score'}</h3>
          </div>

          <div className="relative my-6 flex items-center justify-center">
            {/* Styled visual circle wrapper */}
            <div className="w-40 h-40 rounded-full border-[10px] border-slate-100 dark:border-slate-800 flex items-center justify-center">
              <div className="text-center space-y-0.5">
                <span className="text-3xl font-black text-emerald-600" id="occupancy-rate-num">{occupancyPercentage}%</span>
                <p className="text-[9px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Waa dagan yihiin' : 'Occupied Key'}</p>
              </div>
            </div>
            
            {/* Overlay visual accent */}
            <div className="absolute inset-x-0 bottom-0 bg-emerald-500/10 h-2 blur-md" />
          </div>

          <div className="w-full grid grid-cols-2 gap-2 text-xs border-t border-slate-50 dark:border-slate-850 pt-3 text-left">
            <div>
              <span className="h-2 w-2 rounded-full bg-emerald-505 bg-emerald-600 inline-block mr-1.5" />
              <span className="text-slate-400">{t('occupiedUnits')}</span>
              <p className="font-bold text-slate-900 dark:text-white pl-3.5">{totalRentedUnits.length}</p>
            </div>
            <div>
              <span className="h-2 w-2 rounded-full bg-slate-205 bg-slate-305 bg-slate-300 inline-block mr-1.5" />
              <span className="text-slate-400">{t('vacantUnits')}</span>
              <p className="font-bold text-slate-900 dark:text-white pl-3.5">{units.length - totalRentedUnits.length}</p>
            </div>
          </div>
        </div>

        {/* Rent Efficiency metrics log */}
        <div className="bg-white dark:bg-slate-900 p-5 border border-slate-100 dark:border-slate-805 rounded-2xl shadow-sm space-y-4 lg:col-span-2">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">{language === 'so' ? 'Naficnimada lacag-ururinta' : 'Collection efficiency index'}</h3>
            <span className="text-xs bg-emerald-50 dark:bg-emerald-955/20 text-emerald-805 font-bold px-2 py-0.5 rounded">{collectionEfficiency}% {language === 'so' ? 'Ururiyey' : 'Collected'}</span>
          </div>

          <div className="space-y-4">
            
            {/* Expected vs Outstanding arrears stats display */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-500">{language === 'so' ? 'Dakhliga la rabo bishaan' : 'Gross Expected Rent (Month)'}</span>
                <span className="text-slate-900 dark:text-white font-heavy">${grossExpectedMonthlyRent.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-500">{language === 'so' ? 'Deymaha kiraystayaasha ee muuqda' : 'Unresolved Rent Arrears'}</span>
                <span className="text-xl font-black text-rose-650">${totalOutstandingArrears.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-rose-500 h-full rounded-full" 
                  style={{ width: `${Math.min(100, (totalOutstandingArrears / (grossExpectedMonthlyRent || 1)) * 100)}%` }} 
                />
              </div>
            </div>

            {/* Quick stats bulletin info */}
            <div className="p-3.5 bg-slate-55 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-xl flex gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 font-semibold items-start text-left">
              <Info className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {language === 'so'
                  ? 'Lacag ururinta guryaha ee rasiidhada ku lifaaqan waxay muujinayaan in dakhligii la qorsheeyay inta badan la helay, halka deynta maqan la raadinayo.'
                  : 'Arrears metrics show historical sums minus EVC/Zaad deposits. Running ledger updates ensure automatic reconciliation on next tenant statement generation.'}
              </span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
