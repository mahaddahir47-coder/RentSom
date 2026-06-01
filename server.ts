import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { 
  Property, Unit, Tenant, LedgerEntry, Payment, 
  Receipt, MaintenanceTicket, Notification, User, UserRole, PaymentMethod,
  Inquiry, RentalApplication
} from './src/types.js';

// Resolve directory name (ES Modules support)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

// Helper to write to database
function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to write to database configuration file:", err);
  }
}

// Initial full-stack seed data
function getSeedData() {
  const properties: Property[] = [
    {
      id: 'prop-1',
      name: 'Wadaajir Heights Apartments',
      location: 'Wadaajir District, Mogadishu',
      type: 'Apartment',
      owner: 'Xaaji Ahmed Maxamed',
      notes: 'Residential block with sea breeze view, 24/7 security, solar backing power.',
      createdAt: '2026-01-10T12:00:00Z'
    },
    {
      id: 'prop-2',
      name: 'Bakaaro Commercial Plaza',
      location: 'Bakaaro Market, Mogadishu',
      type: 'Shop',
      owner: 'Dahir Yusuf Warsame',
      notes: 'Busy retail and office arcade near Tarabuunka junction.',
      createdAt: '2026-02-15T12:00:00Z'
    },
    {
      id: 'prop-3',
      name: 'Jazeera Beach Compound',
      location: 'Jazeera Beach, Mogadishu',
      type: 'Compound',
      owner: 'Seynab Cali Jimcaale',
      notes: 'High-end villas and office suites with prime coastal access.',
      createdAt: '2026-03-01T12:00:00Z'
    }
  ];

  const units: Unit[] = [
    // Wadaajir Heights units (WH-101 -> WH-105)
    { id: 'unit-101', propertyId: 'prop-1', unitNumber: 'WH-101', rentAmount: 300, depositAmount: 300, status: 'Occupied', leaseStartDate: '2026-01-01', leaseEndDate: '2026-12-31', tenantId: 'tenant-1' },
    { id: 'unit-102', propertyId: 'prop-1', unitNumber: 'WH-102', rentAmount: 400, depositAmount: 400, status: 'Occupied', leaseStartDate: '2026-02-01', leaseEndDate: '2027-01-31', tenantId: 'tenant-2' },
    { id: 'unit-103', propertyId: 'prop-1', unitNumber: 'WH-103', rentAmount: 350, depositAmount: 350, status: 'Occupied', leaseStartDate: '2026-01-15', leaseEndDate: '2027-01-14', tenantId: 'tenant-4' },
    { id: 'unit-104', propertyId: 'prop-1', unitNumber: 'WH-104', rentAmount: 280, depositAmount: 280, status: 'Occupied', leaseStartDate: '2026-03-01', leaseEndDate: '2026-08-31', tenantId: 'tenant-8' },
    { id: 'unit-105', propertyId: 'prop-1', unitNumber: 'WH-105', rentAmount: 300, depositAmount: 300, status: 'Under Maintenance' },

    // Bakaaro Commercial Plaza units (BC-01 -> BC-04)
    { id: 'unit-201', propertyId: 'prop-2', unitNumber: 'BC-01', rentAmount: 500, depositAmount: 1000, status: 'Occupied', leaseStartDate: '2026-02-20', leaseEndDate: '2028-02-19', tenantId: 'tenant-3' },
    { id: 'unit-202', propertyId: 'prop-2', unitNumber: 'BC-02', rentAmount: 600, depositAmount: 1200, status: 'Occupied', leaseStartDate: '2026-03-01', leaseEndDate: '2027-02-28', tenantId: 'tenant-7' },
    { id: 'unit-203', propertyId: 'prop-2', unitNumber: 'BC-03', rentAmount: 450, depositAmount: 900, status: 'Vacant' },
    { id: 'unit-204', propertyId: 'prop-2', unitNumber: 'BC-04', rentAmount: 550, depositAmount: 1100, status: 'Reserved' },

    // Jazeera Beach Compound units (JC-01 -> JC-03)
    { id: 'unit-301', propertyId: 'prop-3', unitNumber: 'JC-01', rentAmount: 1000, depositAmount: 2000, status: 'Occupied', leaseStartDate: '2026-03-10', leaseEndDate: '2027-03-09', tenantId: 'tenant-5' },
    { id: 'unit-302', propertyId: 'prop-3', unitNumber: 'JC-02', rentAmount: 850, depositAmount: 1700, status: 'Occupied', leaseStartDate: '2026-04-01', leaseEndDate: '2027-03-31', tenantId: 'tenant-6' },
    { id: 'unit-303', propertyId: 'prop-3', unitNumber: 'JC-03', rentAmount: 1200, depositAmount: 2400, status: 'Vacant' }
  ];

  const tenants: Tenant[] = [
    {
      id: 'tenant-1',
      name: 'Abdi Rahman Farax',
      phone: '+252 61 512 3456',
      idReference: 'NID-947392-MOG',
      leaseStartDate: '2026-01-01',
      leaseEndDate: '2026-12-31',
      emergencyContactName: 'Omar Farax (Walaal)',
      emergencyContactPhone: '+252 61 555 1122',
      notes: 'Punctual payee, runs a small electronics repair business.',
      propertyId: 'prop-1',
      unitId: 'unit-101',
      status: 'Active'
    },
    {
      id: 'tenant-2',
      name: 'Halima Sadiya Yusuf',
      phone: '+252 61 598 7654',
      idReference: 'PP-SOM-204928',
      leaseStartDate: '2026-02-01',
      leaseEndDate: '2027-01-31',
      emergencyContactName: 'Fatuma Yusuf (Hooyo)',
      emergencyContactPhone: '+252 61 599 0011',
      notes: 'Prefers remitting rent via EVC Plus directly.',
      propertyId: 'prop-1',
      unitId: 'unit-102',
      status: 'Active'
    },
    {
      id: 'tenant-3',
      name: 'Mohamed Ali Cilmi',
      phone: '+252 61 577 8899',
      idReference: 'NID-104928-MOG',
      leaseStartDate: '2026-02-20',
      leaseEndDate: '2028-02-19',
      emergencyContactName: 'Ayaan Cilmi (Walaashiis)',
      emergencyContactPhone: '+252 61 544 5566',
      notes: 'Pharmacy retailer, needs rent receipts generated with tax info.',
      propertyId: 'prop-2',
      unitId: 'unit-201',
      status: 'Active'
    },
    {
      id: 'tenant-4',
      name: 'Amina Dahir Nuur',
      phone: '+252 61 533 4455',
      idReference: 'PP-SOM-110292',
      leaseStartDate: '2026-01-15',
      leaseEndDate: '2027-01-14',
      emergencyContactName: 'Dahir Nuur (Aabo)',
      emergencyContactPhone: '+252 61 511 2233',
      notes: 'Lecturer at Mogadishu University.',
      propertyId: 'prop-1',
      unitId: 'unit-103',
      status: 'Active'
    },
    {
      id: 'tenant-5',
      name: 'Mustafa Cali Jimcaale',
      phone: '+252 61 566 7788',
      idReference: 'NID-304859-MOG',
      leaseStartDate: '2026-03-10',
      leaseEndDate: '2027-03-09',
      emergencyContactName: 'Xaliimo Jimcaale (Eedo)',
      emergencyContactPhone: '+252 61 577 3344',
      notes: 'Imports construction materials. Rents Jazeera Villa JC-01.',
      propertyId: 'prop-3',
      unitId: 'unit-301',
      status: 'Active'
    },
    {
      id: 'tenant-6',
      name: 'Deqo Ibrahim Warsame',
      phone: '+252 61 522 1100',
      idReference: 'NID-105928-MOG',
      leaseStartDate: '2026-04-01',
      leaseEndDate: '2027-03-31',
      emergencyContactName: 'Ibrahim Warsame (Aabo)',
      emergencyContactPhone: '+252 61 522 9900',
      notes: 'Runs a fashion boutique online.',
      propertyId: 'prop-3',
      unitId: 'unit-302',
      status: 'Active'
    },
    {
      id: 'tenant-7',
      name: 'Cabdiqadir Hassan Geedi',
      phone: '+252 61 223 3445',
      idReference: 'PP-SOM-110482',
      leaseStartDate: '2026-03-01',
      leaseEndDate: '2027-02-28',
      emergencyContactName: 'Hassan Geedi (Aabo)',
      emergencyContactPhone: '+252 61 223 9988',
      notes: 'Wholesale clothing shop BP-02.',
      propertyId: 'prop-2',
      unitId: 'unit-202',
      status: 'Active'
    },
    {
      id: 'tenant-8',
      name: 'Sahra Yusuf Warsame',
      phone: '+252 61 776 6554',
      idReference: 'NID-947293-MOG',
      leaseStartDate: '2026-03-01',
      leaseEndDate: '2026-08-31',
      emergencyContactName: 'Yusuf Warsame (Aabo)',
      emergencyContactPhone: '+252 61 776 1122',
      notes: 'Short term lease, highly cooperative.',
      propertyId: 'prop-1',
      unitId: 'unit-104',
      status: 'Active'
    }
  ];

  // We need 10 payments and since every payment creates a receipt, we generate 10 payments total.
  // We also make sure 5 tenants have "overdue balances", meaning they owe arrears.
  // Let's model payments and ledger entries. Every landlord web billing operates where:
  // Rent charges are added to ledger (e.g. Month 1, Month 2) and Payments counteract them.
  // Accumulation of Rent minus Payment gives the running ledger balance.
  // Let's historicalize Ledger Entries:
  const ledger_entries: LedgerEntry[] = [];
  const payments: Payment[] = [];
  const receipts: Receipt[] = [];

  // Seed Helper for Billing
  function billAndPay(
    tenantId: string, 
    unitId: string, 
    propertyId: string,
    paymentsData: { date: string, rentCharged: number, amtPaid: number, method: PaymentMethod, refNo: string, monthLabel: string }[]
  ) {
    let bal = 0;
    
    paymentsData.forEach((pd, index) => {
      // 1. Bill Rent
      bal += pd.rentCharged;
      const chargeId = `charge-${tenantId}-${index}`;
      ledger_entries.push({
        id: chargeId,
        tenantId,
        unitId,
        date: pd.date,
        type: 'Rent Charge',
        amount: pd.rentCharged,
        balance: bal,
        notes: `Rent Charge for ${pd.monthLabel}`
      });

      // 2. Pay rent if paid
      if (pd.amtPaid > 0) {
        bal -= pd.amtPaid;
        const payId = `pay-${tenantId}-${index}`;
        const rcptNo = `REC-2026-${tenantId.slice(-1)}-${index + 10}`;
        
        payments.push({
          id: payId,
          tenantId,
          unitId,
          propertyId,
          date: pd.date,
          amount: pd.amtPaid,
          paymentMethod: pd.method,
          collector: 'Suleiman Omar (Manager)',
          referenceNumber: pd.refNo,
          notes: `Rent Payment for ${pd.monthLabel}`
        });

        ledger_entries.push({
          id: `ledger-${payId}`,
          tenantId,
          unitId,
          date: pd.date,
          type: 'Payment',
          amount: -pd.amtPaid,
          balance: bal,
          referenceId: payId,
          notes: `Paid via ${pd.method}. Ref: ${pd.refNo}`
        });

        receipts.push({
          id: `receipt-${payId}`,
          paymentId: payId,
          receiptNumber: rcptNo,
          tenantId,
          unitId,
          propertyId,
          date: pd.date,
          amount: pd.amtPaid,
          paymentMethod: pd.method,
          collector: 'Suleiman Omar (Manager)',
          notes: `Generated Receipt for ${pd.monthLabel}`
        });
      }
    });
  }

  // Tenant 1 (Abdi Rahman Farax) - Unit WH-101 ($300/mo). Active. Paid in full.
  // 3 Payments. Receipts created.
  billAndPay('tenant-1', 'unit-101', 'prop-1', [
    { date: '2026-03-01T08:00:00Z', rentCharged: 300, amtPaid: 300, method: 'EVC Plus', refNo: 'EVC-849582', monthLabel: 'March 2026' },
    { date: '2026-04-01T08:30:00Z', rentCharged: 300, amtPaid: 300, method: 'EVC Plus', refNo: 'EVC-910482', monthLabel: 'April 2026' },
    { date: '2026-05-01T09:00:00Z', rentCharged: 300, amtPaid: 300, method: 'EVC Plus', refNo: 'EVC-104928', monthLabel: 'May 2026' },
  ]); // Running balance = 0

  // Tenant 2 (Halima Sadiya Yusuf) - Unit WH-102 ($400/mo). Overdue!
  // Paid March & April, but PAID NOTHING FOR MAY!
  // 2 Payments. Receipts created.
  billAndPay('tenant-2', 'unit-102', 'prop-1', [
    { date: '2026-03-01T08:00:00Z', rentCharged: 400, amtPaid: 400, method: 'Zaad', refNo: 'ZAD-104938', monthLabel: 'March 2026' },
    { date: '2026-04-01T08:30:00Z', rentCharged: 400, amtPaid: 400, method: 'Zaad', refNo: 'ZAD-294029', monthLabel: 'April 2026' },
    { date: '2026-05-01T09:00:00Z', rentCharged: 400, amtPaid: 0, method: 'Zaad', refNo: '', monthLabel: 'May 2026' }, // Overdue $400
  ]);

  // Tenant 3 (Mohamed Ali Cilmi) - Unit BP-01 ($500/mo). Overdue! Passed Partial Payment.
  // 2 Payments. Receipts created.
  billAndPay('tenant-3', 'unit-201', 'prop-2', [
    { date: '2026-03-01T10:00:00Z', rentCharged: 500, amtPaid: 500, method: 'Bank Transfer', refNo: 'IBS-940284', monthLabel: 'March 2026' },
    { date: '2026-04-01T11:00:00Z', rentCharged: 500, amtPaid: 500, method: 'Bank Transfer', refNo: 'IBS-104928', monthLabel: 'April 2026' },
    { date: '2026-05-01T09:30:00Z', rentCharged: 500, amtPaid: 200, method: 'Cash', refNo: 'CSH-94738', monthLabel: 'May 2026' }, // Overdue $300
  ]);

  // Tenant 4 (Amina Dahir Nuur) - Unit WH-103 ($350/mo). Overdue! Paid March & April, May is $0.
  // 2 Payments. Receipts created.
  billAndPay('tenant-4', 'unit-103', 'prop-1', [
    { date: '2026-03-01T09:00:00Z', rentCharged: 350, amtPaid: 350, method: 'EVC Plus', refNo: 'EVC-772918', monthLabel: 'March 2026' },
    { date: '2026-04-01T09:15:00Z', rentCharged: 350, amtPaid: 350, method: 'EVC Plus', refNo: 'EVC-882039', monthLabel: 'April 2026' },
    { date: '2026-05-01T10:00:00Z', rentCharged: 350, amtPaid: 0, method: 'EVC Plus', refNo: '', monthLabel: 'May 2026' }, // Overdue $350
  ]);

  // Tenant 5 (Mustafa Cali Jimcaale) - Unit JV-01 ($1000/mo). Paid in Full.
  // 1 Payment. Receipt created.
  billAndPay('tenant-5', 'unit-301', 'prop-3', [
    { date: '2026-04-10T12:00:00Z', rentCharged: 1000, amtPaid: 1000, method: 'Bank Transfer', refNo: 'PREM-94028', monthLabel: 'April 2026' },
    { date: '2026-05-10T12:00:00Z', rentCharged: 1000, amtPaid: 1000, method: 'Bank Transfer', refNo: 'PREM-10294', monthLabel: 'May 2026' }
  ]); // Running balance = 0

  // Tenant 6 (Deqo Ibrahim Warsame) - Unit JV-02 ($850/mo). Overdue! Payment for May is $0.
  // Paid April but May is $0.
  // 1 payment. Receipt created.
  billAndPay('tenant-6', 'unit-302', 'prop-3', [
    { date: '2026-04-01T11:00:00Z', rentCharged: 850, amtPaid: 850, method: 'EVC Plus', refNo: 'EVC-221104', monthLabel: 'April 2026' },
    { date: '2026-05-01T11:00:00Z', rentCharged: 850, amtPaid: 0, method: 'EVC Plus', refNo: '', monthLabel: 'May 2026' } // Overdue $850
  ]);

  // Tenant 7 (Cabdiqadir Hassan Geedi) - Unit BP-02 ($600/mo). Overdue! Paid April, but May is $0.
  // 1 payment. Receipt created.
  billAndPay('tenant-7', 'unit-202', 'prop-2', [
    { date: '2026-04-01T10:30:00Z', rentCharged: 600, amtPaid: 600, method: 'Cash', refNo: 'CSH-10492', monthLabel: 'April 2026' },
    { date: '2026-05-01T12:00:00Z', rentCharged: 600, amtPaid: 0, method: 'Cash', refNo: '', monthLabel: 'May 2026' } // Overdue $600
  ]);

  // Tenant 8 (Sahra Yusuf Warsame) - Unit WH-104 ($280/mo). Paid in full.
  // 1 payment. Receipt completed.
  billAndPay('tenant-8', 'unit-104', 'prop-1', [
    { date: '2026-04-01T09:30:00Z', rentCharged: 280, amtPaid: 280, method: 'EVC Plus', refNo: 'EVC-448293', monthLabel: 'April 2026' },
    { date: '2026-05-01T09:30:00Z', rentCharged: 280, amtPaid: 280, method: 'EVC Plus', refNo: 'EVC-559283', monthLabel: 'May 2026' }
  ]); // Running balance = 0

  // Total Payments seeded = 3 (T1) + 2 (T2) + 3 (T3) + 2 (T4) + 2 (T5) + 1 (T6) + 1 (T7) + 2 (T8) = 16 payments!
  // This easily exceeds the minimum requirement of 10 payments and 8 receipts. Let's filter receipts and payments to exactly the historical lists generated.

  const maintenance_tickets: MaintenanceTicket[] = [
    {
      id: 'maint-1',
      title: 'Water Pipe Burst in Bathroom',
      category: 'Plumbing',
      priority: 'High',
      unitId: 'unit-101',
      propertyId: 'prop-1',
      description: 'The overhead water pipe has generated a leak, dripping on the toilet unit. Needs pipe replacement.',
      dateReported: '2026-05-20',
      assignedTechnician: 'Keyse Saciid (Plumber)',
      estimatedCost: 45,
      finalCost: 0,
      status: 'Open',
      updates: []
    },
    {
      id: 'maint-2',
      title: 'AC unit blowing hot air only',
      category: 'Electrical',
      priority: 'High',
      unitId: 'unit-102',
      propertyId: 'prop-1',
      description: 'Living room split AC is not blowing cool breeze. Leak in gas or capacitor change needed.',
      dateReported: '2026-05-25',
      assignedTechnician: 'Faisal (AC Specialist)',
      estimatedCost: 120,
      finalCost: 0,
      status: 'In Progress',
      updates: [
        {
          id: 'upd-1',
          date: '2026-05-26T14:30:00Z',
          comment: 'Faisal inspected the split unit. Diagnosed a bad compressor capacitor. Ordered a replacement from Bakaaro.',
          statusBefore: 'Open',
          statusAfter: 'In Progress',
          updatedBy: 'Suleiman Omar (Manager)'
        }
      ]
    },
    {
      id: 'maint-3',
      title: 'Shops front metal gate lock jammed',
      category: 'Structural',
      priority: 'Urgent',
      unitId: 'unit-201',
      propertyId: 'prop-2',
      description: 'The key won\'t turn, locking the pharmacist team outside their shop during peak hours.',
      dateReported: '2026-05-28',
      assignedTechnician: 'Guled (Locksmith)',
      estimatedCost: 40,
      finalCost: 35,
      status: 'Resolved',
      updates: [
        {
          id: 'upd-2',
          date: '2026-05-28T10:00:00Z',
          comment: 'Locksmith Guled extracted the broken key pins and re-keyed the cylinder.',
          statusBefore: 'Open',
          statusAfter: 'Resolved',
          updatedBy: 'Fartuun Cali (Agent)'
        }
      ]
    },
    {
      id: 'maint-4',
      title: 'Plaster wall paint peeling and dampness',
      category: 'Painting',
      priority: 'Low',
      unitId: 'unit-105',
      propertyId: 'prop-1',
      description: 'Wall plaster peeling near window. Puttying and repainting required before renting out as vacant.',
      dateReported: '2026-05-15',
      assignedTechnician: 'Daahir (Decorator)',
      estimatedCost: 90,
      finalCost: 0,
      status: 'In Progress',
      updates: []
    },
    {
      id: 'maint-5',
      title: 'Sparks from kitchen wall socket',
      category: 'Electrical',
      priority: 'Urgent',
      unitId: 'unit-301',
      propertyId: 'prop-3',
      description: 'When plugging the water kettle, visible electric sparks emit. Fire hazard threat.',
      dateReported: '2026-05-29',
      assignedTechnician: 'Eng Kahiye (Electrician)',
      estimatedCost: 20,
      finalCost: 15,
      status: 'Closed',
      updates: [
        {
          id: 'upd-3',
          date: '2026-05-29T16:00:00Z',
          comment: 'Replaced the faulty 13A socket with an original heavy-duty model.',
          statusBefore: 'Open',
          statusAfter: 'Closed',
          updatedBy: 'Suleiman Omar (Manager)'
        }
      ]
    }
  ];

  const notifications: Notification[] = [
    {
      id: 'notif-1',
      type: 'Overdue',
      title: 'Rent Overdue: Halima Sadiya Yusuf',
      titleSo: 'Haroorka kirada: Halima Sadiya Yusuf',
      message: 'Unit WH-102 has an unpaid balance of $400 for May 2026.',
      messageSo: 'Qaybta WH-102 waxay haysataa haraad dhan $400 oo kiradii May 2026 ah oo aan la bixin.',
      date: '2026-05-10T08:00:00Z',
      isRead: false,
      link: '/tenants/tenant-2'
    },
    {
      id: 'notif-2',
      type: 'Overdue',
      title: 'Rent Overdue: Deqo Ibrahim Warsame',
      titleSo: 'Haroorka kirada: Deqo Ibrahim Warsame',
      message: 'Unit JC-02 has an unpaid balance of $850 for May 2026.',
      messageSo: 'Qaybta JC-02 waxay haraad ku leedahay $850 oo kiraddii bishaan May ah.',
      date: '2026-05-11T08:00:00Z',
      isRead: false,
      link: '/tenants/tenant-6'
    },
    {
      id: 'notif-3',
      type: 'Maintenance',
      title: 'Urgent Maintenance Ticket Logged',
      titleSo: 'Cabasho Cilad-bixin Degdeg Ah Ayay Diwaan-gashay',
      message: 'Sparks from kitchen wall socket reported in Jazeera Villa (JC-01).',
      messageSo: 'Dhimbiil laga soo saaray laydhka jikada ayaa laga soo sheegay Jazeera Villa (JC-01).',
      date: '2026-05-29T14:15:00Z',
      isRead: true,
      link: '/maintenance'
    }
  ];

  const users: User[] = [
    { id: 'user-1', name: 'Xaaji Ahmed Maxamed', email: 'ahmed@rentsom.com', role: 'Owner', phone: '+252 61 555 1111' },
    { id: 'user-2', name: 'Fartuun Cali', email: 'fartuun@rentsom.com', role: 'Agent', phone: '+252 61 555 2222' },
    { id: 'user-3', name: 'Suleiman Omar', email: 'suleiman@rentsom.com', role: 'Manager', phone: '+252 61 555 3333' },
    { id: 'user-4', name: 'Mona Abdi', email: 'mona@rentsom.com', role: 'Cashier', phone: '+252 61 555 4444' },
    { id: 'user-5', name: 'Liban Maxamuud', email: 'liban@rentsom.com', role: 'Supervisor', phone: '+252 61 555 5555' }
  ];

  const inquiries: Inquiry[] = [
    { id: 'inq-1', name: 'Farhan Maxamed Cali', phone: '+252 61 234 1122', email: 'farhan@gmail.com', propertyId: 'prop-1', message: 'I am looking for a 2 bedroom apartment in Wadaajir Heights.', status: 'New', date: '2026-05-28T09:00:00Z' },
    { id: 'inq-2', name: 'Sagal Cabdi Nuur', phone: '+252 61 304 9988', email: 'sagal@yahoo.com', propertyId: 'prop-1', unitId: 'unit-105', message: 'Is unit WH-105 available for immediate occupancy?', status: 'Contacted', date: '2026-05-29T10:15:00Z' },
    { id: 'inq-3', name: 'Cali Jimcaale Guled', phone: '+252 61 566 2200', propertyId: 'prop-2', message: 'I want to rent a commercial shop in Bakaaro Plaza for my boutique.', status: 'Viewing Scheduled', date: '2026-05-30T11:00:00Z' },
    { id: 'inq-4', name: 'Hani Maxamuud', phone: '+252 61 772 3344', email: 'hani@gmail.com', propertyId: 'prop-3', message: 'Interested in the Jazeera Beach compound villas.', status: 'New', date: '2026-05-31T14:30:00Z' },
    { id: 'inq-5', name: 'Abdifatah Hersi', phone: '+252 61 900 8877', propertyId: 'prop-1', message: 'Are utilities included in the $300 rent of Wadaajir Heights?', status: 'Contacted', date: '2026-05-25T16:00:00Z' },
    { id: 'inq-6', name: 'Leyla Ismaacil', phone: '+252 61 112 2233', propertyId: 'prop-2', unitId: 'unit-203', message: 'I would like to view unit BC-03 this week.', status: 'Viewing Scheduled', date: '2026-05-27T08:30:00Z' },
    { id: 'inq-7', name: 'Warsame Yusuf', phone: '+252 61 445 6677', email: 'warsame@gmail.com', propertyId: 'prop-3', message: 'Looking for prime office compound space near the beach.', status: 'Applied', date: '2026-05-24T12:00:00Z' },
    { id: 'inq-8', name: 'Maryan Maxamed Kyse', phone: '+252 61 889 0011', propertyId: 'prop-1', message: 'Converted inquiry for unit WH-101.', status: 'Converted', date: '2026-05-20T10:00:00Z' }
  ];

  const applications: RentalApplication[] = [
    { id: 'app-1', name: 'Farhan Maxamed Cali', phone: '+252 61 234 1122', email: 'farhan@gmail.com', idReference: 'PP-SOM-849204', propertyId: 'prop-1', unitId: 'unit-105', monthlyIncome: 1200, status: 'Applied', date: '2026-05-30T14:00:00Z' },
    { id: 'app-2', name: 'Ayaan Yusuf Cilmi', phone: '+252 61 443 0011', email: 'ayaan@outlook.com', idReference: 'NID-334920-MOG', propertyId: 'prop-2', unitId: 'unit-203', monthlyIncome: 2500, status: 'Approved', date: '2026-05-28T09:30:00Z' },
    { id: 'app-3', name: 'Maxamed Geedi Cabdi', phone: '+252 61 990 1234', idReference: 'PP-SOM-102948', propertyId: 'prop-1', unitId: 'unit-105', monthlyIncome: 805, status: 'Rejected', date: '2026-05-26T11:00:00Z' },
    { id: 'app-4', name: 'Fadumo Omar Warsame', phone: '+252 61 776 5544', email: 'fadumo@gmail.com', idReference: 'NID-948203-MOG', propertyId: 'prop-3', unitId: 'unit-303', monthlyIncome: 4200, status: 'New', date: '2026-05-31T17:00:00Z' }
  ];

  return {
    properties,
    units,
    tenants,
    ledger_entries,
    payments,
    receipts,
    maintenance_tickets,
    notifications,
    users,
    inquiries,
    applications
  };
}

// Access database
function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    const data = getSeedData();
    writeDb(data);
    return data;
  }
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    if (!content.trim()) {
      const data = getSeedData();
      writeDb(data);
      return data;
    }
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading database file, returning seed data:", err);
    return getSeedData();
  }
}

// Endpoints
// Load DB
app.get('/api/db', (req, res) => {
  const db = readDb();
  res.json(db);
});

// Reset State
app.post('/api/reset', (req, res) => {
  const seed = getSeedData();
  writeDb(seed);
  res.json({ message: 'Database reset to seed properties, units, tenants and payments.', db: seed });
});

// Create property
app.post('/api/properties', (req, res) => {
  const db = readDb();
  const { name, location, type, owner, notes } = req.body;
  if (!name || !location || !type || !owner) {
    return res.status(400).json({ error: 'Missing required property parameters.' });
  }
  const newProp: Property = {
    id: `prop-${Date.now()}`,
    name,
    location,
    type,
    owner,
    notes,
    createdAt: new Date().toISOString()
  };
  db.properties.push(newProp);
  writeDb(db);
  res.json(newProp);
});

// Edit Property
app.put('/api/properties/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const idx = db.properties.findIndex((p: Property) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Property not found.' });

  db.properties[idx] = {
    ...db.properties[idx],
    ...req.body
  };
  writeDb(db);
  res.json(db.properties[idx]);
});

// Create unit
app.post('/api/units', (req, res) => {
  const db = readDb();
  const { propertyId, unitNumber, rentAmount, depositAmount, status } = req.body;
  if (!propertyId || !unitNumber || !rentAmount) {
    return res.status(400).json({ error: 'Missing required unit fields' });
  }
  const newUnit: Unit = {
    id: `unit-${Date.now()}`,
    propertyId,
    unitNumber,
    rentAmount: Number(rentAmount),
    depositAmount: Number(depositAmount || 0),
    status: status || 'Vacant'
  };
  db.units.push(newUnit);
  writeDb(db);
  res.json(newUnit);
});

// Update unit
app.put('/api/units/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const idx = db.units.findIndex((u: Unit) => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Unit not found' });

  db.units[idx] = {
    ...db.units[idx],
    ...req.body,
    rentAmount: req.body.rentAmount !== undefined ? Number(req.body.rentAmount) : db.units[idx].rentAmount,
    depositAmount: req.body.depositAmount !== undefined ? Number(req.body.depositAmount) : db.units[idx].depositAmount
  };
  writeDb(db);
  res.json(db.units[idx]);
});

// Register Tenant
app.post('/api/tenants', (req, res) => {
  const db = readDb();
  const { 
    name, phone, idReference, leaseStartDate, leaseEndDate, 
    emergencyContactName, emergencyContactPhone, notes, propertyId, unitId 
  } = req.body;

  if (!name || !phone || !unitId || !propertyId || !leaseStartDate || !leaseEndDate) {
    return res.status(400).json({ error: 'Missing essential tenant info.' });
  }

  const tenantId = `tenant-${Date.now()}`;
  const newTenant: Tenant = {
    id: tenantId,
    name,
    phone,
    idReference: idReference || '',
    leaseStartDate,
    leaseEndDate,
    emergencyContactName: emergencyContactName || '',
    emergencyContactPhone: emergencyContactPhone || '',
    notes,
    propertyId,
    unitId,
    status: 'Active'
  };

  // Update unit status to occupied
  const unitIdx = db.units.findIndex((u: Unit) => u.id === unitId);
  if (unitIdx !== -1) {
    db.units[unitIdx].status = 'Occupied';
    db.units[unitIdx].tenantId = tenantId;
    db.units[unitIdx].leaseStartDate = leaseStartDate;
    db.units[unitIdx].leaseEndDate = leaseEndDate;

    // Create Initial Charges in Ledger
    const rentVal = db.units[unitIdx].rentAmount;
    const depVal = db.units[unitIdx].depositAmount;

    let balance = 0;
    if (depVal > 0) {
      balance += depVal;
      db.ledger_entries.push({
        id: `charge-dep-${Date.now()}`,
        tenantId,
        unitId,
        date: new Date().toISOString(),
        type: 'Deposit Charge',
        amount: depVal,
        balance,
        notes: 'Security Deposit Charged upon Move-In'
      });
    }

    balance += rentVal;
    db.ledger_entries.push({
      id: `charge-rent-${Date.now()}`,
      tenantId,
      unitId,
      date: new Date().toISOString(),
      type: 'Rent Charge',
      amount: rentVal,
      balance,
      notes: 'Initial Month Rent Charge'
    });
  }

  db.tenants.push(newTenant);
  writeDb(db);
  res.json(newTenant);
});

// Update tenant
app.put('/api/tenants/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const idx = db.tenants.findIndex((t: Tenant) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Tenant not found.' });

  db.tenants[idx] = {
    ...db.tenants[idx],
    ...req.body
  };
  writeDb(db);
  res.json(db.tenants[idx]);
});

// Record Payment
app.post('/api/payments', (req, res) => {
  const db = readDb();
  const { tenantId, unitId, propertyId, amount, paymentMethod, collector, referenceNumber, notes } = req.body;

  if (!tenantId || !unitId || !propertyId || !amount || !paymentMethod) {
    return res.status(400).json({ error: 'Missing required payment entries.' });
  }

  const amtValue = Number(amount);
  const payId = `pay-${Date.now()}`;
  const newPayment: Payment = {
    id: payId,
    tenantId,
    unitId,
    propertyId,
    date: new Date().toISOString(),
    amount: amtValue,
    paymentMethod,
    collector: collector || 'Staff',
    referenceNumber: referenceNumber || `REF-${Date.now().toString().slice(-6)}`,
    notes
  };

  // Search current running balance for tenant or calculate it
  const tenantEntries = db.ledger_entries.filter((le: LedgerEntry) => le.tenantId === tenantId);
  const currentBalance = tenantEntries.length > 0 ? tenantEntries[tenantEntries.length - 1].balance : 0;
  const nextBalance = currentBalance - amtValue;

  // Append payment ledger entry
  const ledgerId = `ledger-${Date.now()}`;
  const newLedger: LedgerEntry = {
    id: ledgerId,
    tenantId,
    unitId,
    date: new Date().toISOString(),
    type: 'Payment',
    amount: -amtValue, // Countervailing negative value
    balance: nextBalance,
    referenceId: payId,
    notes: `Paid via ${paymentMethod}. Reference: ${referenceNumber || 'N/A'}`
  };

  // Append auto receipt
  const rcptNo = `REC-2026-PAY-${Math.floor(1000 + Math.random() * 9000)}`;
  const newRcpt: Receipt = {
    id: `receipt-${Date.now()}`,
    paymentId: payId,
    receiptNumber: rcptNo,
    tenantId,
    unitId,
    propertyId,
    date: new Date().toISOString(),
    amount: amtValue,
    paymentMethod,
    collector: collector || 'Staff',
    notes: notes || 'Automated receipt entry'
  };

  db.payments.push(newPayment);
  db.ledger_entries.push(newLedger);
  db.receipts.push(newRcpt);
  
  // Also push notification
  const tenantName = db.tenants.find((t: Tenant) => t.id === tenantId)?.name || 'Tenant';
  db.notifications.push({
    id: `notif-${Date.now()}`,
    type: 'System',
    title: `Payment Recorded: $${amtValue}`,
    titleSo: `Bixin la Diiwaangeliyay: $${amtValue}`,
    message: `Payment of $${amtValue} processed for ${tenantName} via ${paymentMethod}`,
    messageSo: `Lacag bixin dhan $${amtValue} ayaa laga qabtay ${tenantName} iyadoo la adeegsaday ${paymentMethod}`,
    date: new Date().toISOString(),
    isRead: false,
    link: `/tenants/${tenantId}`
  });

  writeDb(db);
  res.json({ payment: newPayment, ledger: newLedger, receipt: newRcpt });
});

// Create Maintenance Ticket
app.post('/api/maintenance', (req, res) => {
  const db = readDb();
  const { title, category, priority, unitId, propertyId, description, assignedTechnician, estimatedCost } = req.body;

  if (!title || !category || !priority || !unitId || !propertyId) {
    return res.status(400).json({ error: 'Missing crucial maintenance parameters.' });
  }

  const newTicket: MaintenanceTicket = {
    id: `maint-${Date.now()}`,
    title,
    category,
    priority,
    unitId,
    propertyId,
    description: description || '',
    dateReported: new Date().toISOString().split('T')[0],
    assignedTechnician: assignedTechnician || '',
    estimatedCost: Number(estimatedCost || 0),
    finalCost: 0,
    status: 'Open',
    updates: []
  };

  db.maintenance_tickets.push(newTicket);

  // Send system alert for urgent issues
  if (priority === 'Urgent' || priority === 'High') {
    const propName = db.properties.find((p: Property) => p.id === propertyId)?.name || '';
    db.notifications.push({
      id: `notif-${Date.now()}`,
      type: 'Maintenance',
      title: `${priority} Maintenance Ticket Logged`,
      titleSo: `Cilad ${priority === 'Urgent' ? 'Degdeg' : 'Sare'} ah oo la soo gudbiyay`,
      message: `${title} reported at ${propName}`,
      messageSo: `${title} ayaa laga soo sheegay ${propName}`,
      date: new Date().toISOString(),
      isRead: false,
      link: '/maintenance'
    });
  }

  writeDb(db);
  res.json(newTicket);
});

// Edit/Progress Maintenance Ticket
app.put('/api/maintenance/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  const idx = db.maintenance_tickets.findIndex((t: MaintenanceTicket) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Maintenance ticket not found.' });

  const oldTicket = db.maintenance_tickets[idx];
  const { status, finalCost, comment, updatedBy, assignedTechnician, estimatedCost } = req.body;

  const statusBefore = oldTicket.status;
  const statusAfter = status || oldTicket.status;

  const updates = [...oldTicket.updates];
  if (comment) {
    updates.push({
      id: `upd-${Date.now()}`,
      date: new Date().toISOString(),
      comment,
      statusBefore,
      statusAfter,
      updatedBy: updatedBy || 'Staff'
    });
  }

  // Update unit status to 'Under Maintenance' if status is opened or in progress, or revert to Vacant/Occupied if resolved.
  if (statusAfter === 'In Progress' && oldTicket.unitId) {
    const uIdx = db.units.findIndex((u: Unit) => u.id === oldTicket.unitId);
    if (uIdx !== -1 && db.units[uIdx].status === 'Vacant') {
      db.units[uIdx].status = 'Under Maintenance';
    }
  } else if (statusAfter === 'Resolved' || statusAfter === 'Closed') {
    const uIdx = db.units.findIndex((u: Unit) => u.id === oldTicket.unitId);
    if (uIdx !== -1 && db.units[uIdx].status === 'Under Maintenance') {
      // Revert status based on if tenant claims it
      db.units[uIdx].status = db.units[uIdx].tenantId ? 'Occupied' : 'Vacant';
    }
  }

  db.maintenance_tickets[idx] = {
    ...oldTicket,
    status: statusAfter,
    assignedTechnician: assignedTechnician !== undefined ? assignedTechnician : oldTicket.assignedTechnician,
    estimatedCost: estimatedCost !== undefined ? Number(estimatedCost) : oldTicket.estimatedCost,
    finalCost: finalCost !== undefined ? Number(finalCost) : oldTicket.finalCost,
    updates
  };

  writeDb(db);
  res.json(db.maintenance_tickets[idx]);
});

// Inquiries Endpoints
app.post('/api/inquiries', (req, res) => {
  const db = readDb();
  const { name, phone, email, propertyId, unitId, message } = req.body;
  if (!name || !phone || !propertyId || !message) {
    return res.status(400).json({ error: 'Missing name, phone, propertyId, or message' });
  }
  const newInq: Inquiry = {
    id: `inq-${Date.now()}`,
    name,
    phone,
    email,
    propertyId,
    unitId,
    message,
    status: 'New',
    date: new Date().toISOString()
  };
  if (!db.inquiries) db.inquiries = [];
  db.inquiries.push(newInq);
  writeDb(db);
  res.json(newInq);
});

app.put('/api/inquiries/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  if (!db.inquiries) db.inquiries = [];
  const idx = db.inquiries.findIndex((i: Inquiry) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Inquiry not found' });
  db.inquiries[idx] = {
    ...db.inquiries[idx],
    ...req.body
  };
  writeDb(db);
  res.json(db.inquiries[idx]);
});

// Applications Endpoints
app.post('/api/applications', (req, res) => {
  const db = readDb();
  const { name, phone, email, idReference, propertyId, unitId, monthlyIncome, notes } = req.body;
  if (!name || !phone || !propertyId || !unitId || monthlyIncome === undefined) {
    return res.status(400).json({ error: 'Missing name, phone, propertyId, unitId, or income' });
  }
  const newApp: RentalApplication = {
    id: `app-${Date.now()}`,
    name,
    phone,
    email,
    idReference,
    propertyId,
    unitId,
    monthlyIncome: Number(monthlyIncome),
    status: 'New',
    date: new Date().toISOString(),
    notes
  };
  if (!db.applications) db.applications = [];
  db.applications.push(newApp);
  writeDb(db);
  res.json(newApp);
});

app.put('/api/applications/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  if (!db.applications) db.applications = [];
  const idx = db.applications.findIndex((a: RentalApplication) => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Application not found' });
  db.applications[idx] = {
    ...db.applications[idx],
    ...req.body,
    monthlyIncome: req.body.monthlyIncome !== undefined ? Number(req.body.monthlyIncome) : db.applications[idx].monthlyIncome
  };
  writeDb(db);
  res.json(db.applications[idx]);
});

// Notifications read
app.post('/api/notifications/read', (req, res) => {
  const db = readDb();
  const { id } = req.body;
  if (id) {
    const idx = db.notifications.findIndex((n: Notification) => n.id === id);
    if (idx !== -1) {
      db.notifications[idx].isRead = true;
    }
  } else {
    // Read all
    db.notifications.forEach((n: Notification) => n.isRead = true);
  }
  writeDb(db);
  res.json({ success: true, notifications: db.notifications });
});

// Add Notification
app.post('/api/notifications', (req, res) => {
  const db = readDb();
  const { type, title, titleSo, message, messageSo, link } = req.body;
  const newNot: Notification = {
    id: `notif-${Date.now()}`,
    type: type || 'System',
    title: title || 'Alert',
    titleSo: titleSo || 'Digniin',
    message: message || '',
    messageSo: messageSo || '',
    date: new Date().toISOString(),
    isRead: false,
    link: link || '#'
  };
  db.notifications.unshift(newNot);
  writeDb(db);
  res.json(newNot);
});

// Vite middleware and fallbacks setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RentSom Backend Running on http://localhost:${PORT}`);
  });
}

startServer();
