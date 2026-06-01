import React, { useState } from 'react';
import { useApp } from './context/AppContext.tsx';
import { AuthView } from './components/AuthView.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { PropertiesView } from './components/PropertiesView.tsx';
import { TenantsView } from './components/TenantsView.tsx';
import { PaymentsView } from './components/PaymentsView.tsx';
import { ReceiptsView } from './components/ReceiptsView.tsx';
import { MaintenanceView } from './components/MaintenanceView.tsx';
import { InquiriesView } from './components/InquiriesView.tsx';
import { ApplicationsView } from './components/ApplicationsView.tsx';
import { ReportsView } from './components/ReportsView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { RentalApplication } from './types.js';

export default function App() {
  const { user, setUser, setCurrentRole, language, theme, t } = useApp();
  
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard');

  // Drill downs
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);

  // Global action modals triggers
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showMaintTicketModal, setShowMaintTicketModal] = useState(false);
  const [showTenantModal, setShowTenantModal] = useState(false);

  // Preselected modal parameters
  const [preselectedPayTenantId, setPreselectedPayTenantId] = useState<string | null>(null);
  const [maintPropertyId, setMaintPropertyId] = useState<string | null>(null);
  const [maintUnitId, setMaintUnitId] = useState<string | null>(null);

  // Applicant conversion
  const [preloadedApplicantData, setPreloadedApplicantData] = useState<{
    name: string;
    phone: string;
    idReference?: string;
    propertyId: string;
    unitId: string;
  } | null>(null);

  const handleConvertApplicationToTenant = (app: RentalApplication) => {
    setPreloadedApplicantData({
      name: app.name,
      phone: app.phone,
      idReference: app.idReference,
      propertyId: app.propertyId,
      unitId: app.unitId
    });
    setShowTenantModal(true);
    setActiveTab('tenants');
  };

  // Logout routine
  const handleLogout = () => {
    setUser(null);
  };

  // Cross-tab deep navigation dispatchers
  const handleShortcutNavigation = (tab: string, arg?: string) => {
    setActiveTab(tab);
    
    // Reset selected parameters
    setSelectedPropertyId(null);
    setSelectedTenantId(null);
    
    if (tab === 'tenants') {
      if (arg) {
        setSelectedTenantId(arg);
      }
    } else if (tab === 'properties') {
      if (arg) {
        setSelectedPropertyId(arg);
      }
    }
  };

  const openPaymentModal = (tenantId?: string) => {
    if (tenantId) {
      setPreselectedPayTenantId(tenantId);
    } else {
      setPreselectedPayTenantId(null);
    }
    setActiveTab('payments');
    setShowPaymentModal(true);
  };

  const openTicketModal = (propertyId?: string, unitId?: string) => {
    if (propertyId) setMaintPropertyId(propertyId);
    if (unitId) setMaintUnitId(unitId);
    setActiveTab('maintenance');
    setShowMaintTicketModal(true);
  };

  // Callback to link registering unit from inside properties detail view
  const openUnitRegistrationFromProperty = (propertyId: string) => {
    setMaintPropertyId(propertyId);
    openTicketModal(propertyId);
  };

  // Open the printable receipt overlay
  const handleOpenReceipt = (receiptId: string) => {
    setSelectedReceiptId(receiptId);
    setActiveTab('receipts');
  };

  // Check dark/light tags
  const themeClass = theme === 'dark' ? 'dark' : '';

  if (!user) {
    return (
      <div className={`${themeClass} bg-slate-50 dark:bg-slate-950 min-h-screen flex items-center justify-center transition-colors duration-200`}>
        <AuthView />
      </div>
    );
  }

  return (
    <div className={`${themeClass} bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 min-h-screen transition-all duration-150`}>
      <div className="flex flex-col md:flex-row min-h-screen relative">
        
        {/* Navigation sidebar */}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedPropertyId(null);
            setSelectedTenantId(null);
          }} 
          onLogout={handleLogout} 
        />

        {/* Primary Page Canvas */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full box-border">
          
          {activeTab === 'dashboard' && (
            <DashboardView 
              onShortcutClick={handleShortcutNavigation} 
              openPaymentModal={openPaymentModal}
              openTicketModal={openTicketModal}
            />
          )}

          {activeTab === 'properties' && (
            <PropertiesView 
              selectedPropertyId={selectedPropertyId}
              setSelectedPropertyId={setSelectedPropertyId}
              openUnitRegistration={(propId) => openTicketModal(propId)} // Triggers unit/maintenance linking
            />
          )}

          {activeTab === 'tenants' && (
            <TenantsView 
              selectedTenantId={selectedTenantId}
              setSelectedTenantId={setSelectedTenantId}
              openPaymentModal={openPaymentModal}
              showAddTenantModal={showTenantModal}
              setShowAddTenantModal={setShowTenantModal}
              preloadedApplicantData={preloadedApplicantData}
              clearPreloadedApplicantData={() => setPreloadedApplicantData(null)}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentsView 
              showRecordModal={showPaymentModal}
              setShowRecordModal={setShowPaymentModal}
              preselectedTenantId={preselectedPayTenantId}
              setPreselectedTenantId={setPreselectedPayTenantId}
              onReceiptClick={handleOpenReceipt}
            />
          )}

          {activeTab === 'receipts' && (
            <ReceiptsView 
              selectedReceiptId={selectedReceiptId}
              setSelectedReceiptId={setSelectedReceiptId}
            />
          )}

          {activeTab === 'maintenance' && (
            <MaintenanceView 
              showAddTicketModal={showMaintTicketModal}
              setShowAddTicketModal={setShowMaintTicketModal}
              selectedTicketPropertyId={maintPropertyId}
              selectedTicketUnitId={maintUnitId}
              clearTargetUnit={() => {
                setMaintPropertyId(null);
                setMaintUnitId(null);
              }}
            />
          )}

          {activeTab === 'inquiries' && (
            <InquiriesView />
          )}

          {activeTab === 'applications' && (
            <ApplicationsView 
              onConvertSelection={handleConvertApplicationToTenant}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView />
          )}

          {activeTab === 'settings' && (
            <SettingsView />
          )}

        </main>
      </div>
    </div>
  );
}
