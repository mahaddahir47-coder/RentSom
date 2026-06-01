import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Property, Unit, Tenant, LedgerEntry, Payment, 
  Receipt, MaintenanceTicket, Notification, User, UserRole,
  Inquiry, RentalApplication
} from '../types.js';

interface AppContextType {
  language: 'en' | 'so';
  setLanguage: (lang: 'en' | 'so') => void;
  t: (key: string) => string;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  user: User | null;
  setUser: (u: User | null) => void;
  
  // DB States
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  ledgerEntries: LedgerEntry[];
  payments: Payment[];
  receipts: Receipt[];
  maintenanceTickets: MaintenanceTicket[];
  notifications: Notification[];
  users: User[];
  inquiries: Inquiry[];
  applications: RentalApplication[];
  
  // Operations
  loading: boolean;
  refreshDb: () => Promise<void>;
  resetDb: () => Promise<void>;
  addProperty: (prop: Omit<Property, 'id' | 'createdAt'>) => Promise<Property>;
  editProperty: (id: string, prop: Partial<Property>) => Promise<Property>;
  addUnit: (unit: Omit<Unit, 'id'>) => Promise<Unit>;
  editUnit: (id: string, unit: Partial<Unit>) => Promise<Unit>;
  addTenant: (tenant: Omit<Tenant, 'id' | 'status'>) => Promise<Tenant>;
  editTenant: (id: string, tenant: Partial<Tenant>) => Promise<Tenant>;
  recordPayment: (payment: {
    tenantId: string;
    unitId: string;
    propertyId: string;
    amount: number;
    paymentMethod: string;
    collector: string;
    referenceNumber: string;
    notes?: string;
  }) => Promise<any>;
  addMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'dateReported' | 'status' | 'updates'>) => Promise<MaintenanceTicket>;
  updateMaintenanceTicket: (id: string, updateData: {
    status?: string;
    finalCost?: number;
    comment?: string;
    updatedBy?: string;
    assignedTechnician?: string;
    estimatedCost?: number;
  }) => Promise<MaintenanceTicket>;
  markNotificationRead: (id?: string) => Promise<void>;
  addInquiry: (inq: Omit<Inquiry, 'id' | 'date' | 'status'>) => Promise<Inquiry>;
  editInquiry: (id: string, inq: Partial<Inquiry>) => Promise<Inquiry>;
  addApplication: (app: Omit<RentalApplication, 'id' | 'date' | 'status'>) => Promise<RentalApplication>;
  editApplication: (id: string, app: Partial<RentalApplication>) => Promise<RentalApplication>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const dictionary: Record<string, { en: string; so: string }> = {
  // General & Nav
  appName: { en: 'SomRent Admin', so: 'SomRent Admin' },
  appTagline: { en: 'Somalia Property Management SaaS', so: 'SaaS Diiwaangelinta Kirada ee Soomaaliya' },
  dashboard: { en: 'Dashboard', so: 'Heerka Guud (Dashboard)' },
  properties: { en: 'Properties', so: 'Dhismayaasha' },
  units: { en: 'Rental Units', so: 'Qaybaha (Units)' },
  tenants: { en: 'Tenants', so: 'Kiraystayaasha' },
  ledger: { en: 'Ledger Statement', so: 'Xaashida Lacagta' },
  payments: { en: 'Payments', so: 'Lacag Bixinnada' },
  receipts: { en: 'Receipts', so: 'Rasiidada' },
  maintenance: { en: 'Maintenance', so: 'Cilad-bixin' },
  reports: { en: 'Reports & Analytics', so: 'Warbixinno & Baaris' },
  settings: { en: 'Settings', so: 'Hagaajinta' },
  logout: { en: 'Logout', so: 'Kabax' },
  login: { en: 'Landlord & Agent Login', so: 'Galka Maamulaha' },
  language: { en: 'Language', so: 'Luqadda' },
  role: { en: 'Active Role', so: 'Doorka Maamulka' },
  
  // Dashboard indicators
  totalProperties: { en: 'Total Properties', so: 'Dhismayaasha' },
  totalUnits: { en: 'Total Units', so: 'Laamaha Qololka' },
  occupiedUnits: { en: 'Occupied', so: 'Kiraysan' },
  vacantUnits: { en: 'Vacant', so: 'Bannaan' },
  collectedThisMonth: { en: 'Collected This Month', so: 'La Ururiyey Bishaan' },
  overdueTenants: { en: 'Overdue Tenants', so: 'Haroor Ku Keellan' },
  pendingTickets: { en: 'Open Complaints', so: 'Cabasho Furan' },
  alerts: { en: 'Notifications & Actions', so: 'Digniinaha & Waxqabadka' },
  dueSoonTitle: { en: 'Due in next 7 days', so: 'La rabo 7 casho gudahood' },
  highPriorityMaint: { en: 'Critical Repairs', so: 'Hagaajinta Halista ah' },
  
  // Fields & Tables
  propertyName: { en: 'Property Name', so: 'Magaca Dhismaha' },
  location: { en: 'Location', so: 'Goobta / Degmada' },
  type: { en: 'Property Type', so: 'Nooca Hantida' },
  owner: { en: 'Owner / Landowner', so: 'Mulkiilaha' },
  notes: { en: 'Notes / Description', so: 'Faahfaahin dheeri ah' },
  actions: { en: 'Actions', so: 'Hawlgalka' },
  unitNumber: { en: 'Unit Number', so: 'Lambarka Qolka/Xafiiska' },
  rentAmount: { en: 'Monthly Rent', so: 'Kirada Bishii' },
  depositAmount: { en: 'Security Deposit', so: 'Dabaalka / Cammaanad' },
  status: { en: 'Status', so: 'Heerka' },
  leaseStart: { en: 'Lease Start', so: 'Bilaabashada Heshiiska' },
  leaseEnd: { en: 'Lease End', so: 'Dhamaadka Heshiiska' },
  tenantName: { en: 'Tenant Name', so: 'Magaca Kiraystaha' },
  phone: { en: 'Phone Number', so: 'Khadka Taleefanka' },
  idReference: { en: 'ID Ref / Passport', so: 'Aqoonsiga (ID/Passport)' },
  emergencyContact: { en: 'Emergency Contact', so: 'Xiriirka Degdegga' },
  emergencyPhone: { en: 'Emergency Phone', so: 'Taleefanka Degdegga' },
  runningBalance: { en: 'Running Balance', so: 'Haraaga Guud' },
  arrears: { en: 'Arrears Balance', so: 'Deynta Lagu Leeyahay' },
  date: { en: 'Date', so: 'Taariikh' },
  amount: { en: 'Amount', so: 'Cadadka' },
  paymentMethod: { en: 'Method', so: 'Nooca Bixinta' },
  collector: { en: 'Recorded By', so: 'Diiwaangeliyaha' },
  refNumber: { en: 'Transaction Ref', so: 'Lambarka tixraaca' },
  receiptNumber: { en: 'Receipt No', so: 'Warqada Rasiidka' },
  priority: { en: 'Priority', so: 'Muhiimadda' },
  category: { en: 'Category', so: 'Nooca cilada' },
  assignedTech: { en: 'Assigned Technician', so: 'Farsamo-yaqaanka' },
  estCost: { en: 'Est. Cost', so: 'Qiyaasta Kharashka' },
  finalCost: { en: 'Final Cost', so: 'Kharashka Dhicisoobay' },
  description: { en: 'Description', so: 'Faahfaahin' },
  
  // Status Options
  Apartment: { en: 'Apartment', so: 'Zijafo / Aqal' },
  House: { en: 'Villa / House', so: 'Guri Villa ah' },
  Shop: { en: 'Commercial Shop', so: 'Xafiis / Dukaan' },
  Compound: { en: 'Compound / Estate', so: 'Hanti Isku-xiran (Compound)' },
  Office: { en: 'Office Space', so: 'Xafiis shaqo' },
  
  Occupied: { en: 'Occupied', so: 'Kiraysan' },
  Vacant: { en: 'Vacant', so: 'Bannaan' },
  Reserved: { en: 'Reserved', so: 'La xajiyey' },
  'Under Maintenance': { en: 'Under Maintenance', so: 'Cilad bixin ku jirta' },
  
  Open: { en: 'Open / Reported', so: 'Diiwaan-gashan' },
  'In Progress': { en: 'In Progress', so: 'Shaqada ayay ku jirtaa' },
  Resolved: { en: 'Resolved', so: 'La xaliyey' },
  Closed: { en: 'Closed', so: 'La xiray cilada' },

  Low: { en: 'Low', so: 'Yar' },
  Medium: { en: 'Medium', so: 'Dhexdhexaad' },
  High: { en: 'High', so: 'Sare' },
  Urgent: { en: 'Urgent', so: 'Degdeg aad u daran' },

  // Reminders & Templates
  reminderButton: { en: 'Get Shareable Reminder', so: 'Hajir Farriimo Remind-garayn ah' },
  copyReminder: { en: 'Copy Message', so: 'Nuqul farriinta' },
  copiedMsg: { en: 'Copied to Clipboard!', so: 'Waa la soo koobay!' },
  whatsappText: { en: 'WhatsApp ReadyText', so: 'Qaabka WhatsApp' },
  smsText: { en: 'SMS Text', so: 'Farriin gaaban (SMS)' },
  
  // Forms & Modals
  addPropertyTitle: { en: 'Add New Property', so: 'Kordhi Dhismo Cusub' },
  addUnitTitle: { en: 'Add Unit to Property', so: 'Kordhi Qol/Laan Cusub' },
  addTenantTitle: { en: 'Register Tenant & Lease', so: 'Diiwaangeli Kirayste & Heshiis' },
  recordPaymentTitle: { en: 'Record Rental Payment', so: 'Lacag-qabasho Kireed' },
  addTicketTitle: { en: 'Create Maintenance complaint', so: 'Diiwaangeli gili Cilad Cusub' },
  saveButton: { en: 'Save Record', so: 'Kaydi Diiwaanka' },
  cancelButton: { en: 'Cancel', so: 'Ka noqo' },
  filterAll: { en: 'All Properties', so: 'Dhammaan Dhismaha' },
  searchPlaceholder: { en: 'Search tenants by name or phone...', so: 'Ku raadi magac ama taleefan...' },

  // Reports Section
  collectionPerformance: { en: 'Rent Collection performance', so: 'Heerka Ururinta Kirada' },
  occupancyRate: { en: 'Total Occupancy Ratio', so: 'Boqolkiiba Baaxada Guriga' },
  totalReportedCosts: { en: 'Maintenance Repairs Cost', so: 'Kharashka Cilad-bixinta' },
  financialOverview: { en: 'Summary Financial Overview', so: 'Guud-mar Maaliyadeed' },
  totalBilled: { en: 'Billed Rent This Mo', so: 'Kireedka la dalbaday bishaan' },
  totalCollected: { en: 'Collected Rent This Mo', so: 'La Urursaday bishaan' },
  totalArrears: { en: 'Outstanding Arrears', so: 'Deymaha maqan ee deyrta' },
  exportCSV: { en: 'Export to CSV File', so: 'U saar qaabka (CSV)' },
  exportPDF: { en: 'Download Statement Statement', so: 'Degso Xaashida Maaliyadeed (PDF)' },
  resetSystem: { en: 'Reset System Demo Data', so: 'Dib u bilaw Xogta Tijaabada ah' }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<'en' | 'so'>('so'); // Somalia default as request is Somali first bilingual focus
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [currentRole, setCurrentRole] = useState<UserRole>('Owner');
  const [user, setUser] = useState<User | null>(null);
  
  // Database States
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [applications, setApplications] = useState<RentalApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Translation function helper
  const t = (key: string): string => {
    if (dictionary[key]) {
      return dictionary[key][language] || key;
    }
    return key;
  };

  // Sync state loaded with database
  const refreshDb = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/db');
      if (res.ok) {
        const data = await res.json();
        setProperties(data.properties || []);
        setUnits(data.units || []);
        setTenants(data.tenants || []);
        setLedgerEntries(data.ledger_entries || []);
        setPayments(data.payments || []);
        setReceipts(data.receipts || []);
        setMaintenanceTickets(data.maintenance_tickets || []);
        setNotifications(data.notifications || []);
        setUsers(data.users || []);
        setInquiries(data.inquiries || []);
        setApplications(data.applications || []);
        
        // Auto select first user match role
        if (data.users && data.users.length > 0) {
          const matched = data.users.find((u: User) => u.role === currentRole);
          if (matched) setUser(matched);
        }
      }
    } catch (err) {
      console.error('Error fetching backend RentSom database:', err);
    } finally {
      setLoading(false);
    }
  };

  // On Role Change, sync the logged in user as dummy auth
  useEffect(() => {
    if (users.length > 0) {
      const matched = users.find((u: User) => u.role === currentRole);
      if (matched) {
        setUser(matched);
      }
    }
  }, [currentRole, users]);

  // Initial load
  useEffect(() => {
    refreshDb();
  }, []);

  // Set initial theme from standard preferences
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // DB Operations
  const resetDb = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        await refreshDb();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addProperty = async (prop: Omit<Property, 'id' | 'createdAt'>): Promise<Property> => {
    const res = await fetch('/api/properties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prop)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const editProperty = async (id: string, prop: Partial<Property>): Promise<Property> => {
    const res = await fetch(`/api/properties/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prop)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const addUnit = async (u: Omit<Unit, 'id'>): Promise<Unit> => {
    const res = await fetch('/api/units', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(u)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const editUnit = async (id: string, u: Partial<Unit>): Promise<Unit> => {
    const res = await fetch(`/api/units/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(u)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const addTenant = async (tenant: Omit<Tenant, 'id' | 'status'>): Promise<Tenant> => {
    const res = await fetch('/api/tenants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tenant)
    });
    const data = await res.json();
    
    // Auto trigger notification for lease creation
    await fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'System',
        title: `Lease Registered for ${tenant.name}`,
        titleSo: `Heshiis Kiraysi loo hibeeyay ${tenant.name}`,
        message: `Registered lease for Unit ${tenant.unitId} under ${tenant.name}`,
        messageSo: `Wuxuu qoray xarunta ${tenant.unitId} hoos timaada ${tenant.name}`,
        link: '/tenants'
      })
    });
    
    await refreshDb();
    return data;
  };

  const editTenant = async (id: string, tenant: Partial<Tenant>): Promise<Tenant> => {
    const res = await fetch(`/api/tenants/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tenant)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const recordPayment = async (payment: {
    tenantId: string;
    unitId: string;
    propertyId: string;
    amount: number;
    paymentMethod: string;
    collector: string;
    referenceNumber: string;
    notes?: string;
  }): Promise<any> => {
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const addMaintenanceTicket = async (ticket: Omit<MaintenanceTicket, 'id' | 'dateReported' | 'status' | 'updates'>): Promise<MaintenanceTicket> => {
    const res = await fetch('/api/maintenance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticket)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const updateMaintenanceTicket = async (id: string, updateData: {
    status?: string;
    finalCost?: number;
    comment?: string;
    updatedBy?: string;
    assignedTechnician?: string;
    estimatedCost?: number;
  }): Promise<MaintenanceTicket> => {
    const res = await fetch(`/api/maintenance/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const markNotificationRead = async (id?: string): Promise<void> => {
    await fetch('/api/notifications/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    await refreshDb();
  };

  const addInquiry = async (inq: Omit<Inquiry, 'id' | 'date' | 'status'>): Promise<Inquiry> => {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inq)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const editInquiry = async (id: string, inq: Partial<Inquiry>): Promise<Inquiry> => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inq)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const addApplication = async (app: Omit<RentalApplication, 'id' | 'date' | 'status'>): Promise<RentalApplication> => {
    const res = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(app)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  const editApplication = async (id: string, app: Partial<RentalApplication>): Promise<RentalApplication> => {
    const res = await fetch(`/api/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(app)
    });
    const data = await res.json();
    await refreshDb();
    return data;
  };

  return (
    <AppContext.Provider value={{
      language,
      setLanguage,
      t,
      theme,
      setTheme,
      currentRole,
      setCurrentRole,
      user,
      setUser,
      
      properties,
      units,
      tenants,
      ledgerEntries,
      payments,
      receipts,
      maintenanceTickets,
      notifications,
      users,
      inquiries,
      applications,
      
      loading,
      refreshDb,
      resetDb,
      addProperty,
      editProperty,
      addUnit,
      editUnit,
      addTenant,
      editTenant,
      recordPayment,
      addMaintenanceTicket,
      updateMaintenanceTicket,
      markNotificationRead,
      addInquiry,
      editInquiry,
      addApplication,
      editApplication
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used inside an AppProvider context');
  }
  return context;
};
