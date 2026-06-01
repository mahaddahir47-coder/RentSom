export type UserRole = 'Owner' | 'Manager' | 'Agent' | 'Cashier' | 'Supervisor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
}

export type PropertyType = 'Apartment' | 'House' | 'Shop' | 'Compound' | 'Office';

export interface Property {
  id: string;
  name: string;
  location: string;
  type: PropertyType;
  owner: string;
  notes?: string;
  createdAt: string;
}

export type UnitStatus = 'Occupied' | 'Vacant' | 'Reserved' | 'Under Maintenance';

export interface Unit {
  id: string;
  propertyId: string;
  unitNumber: string;
  rentAmount: number;
  depositAmount: number;
  status: UnitStatus;
  leaseStartDate?: string;
  leaseEndDate?: string;
  tenantId?: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  idReference: string;
  leaseStartDate: string;
  leaseEndDate: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  notes?: string;
  propertyId: string;
  unitId: string;
  status: 'Active' | 'Past';
}

export type LedgerEntryType = 'Rent Charge' | 'Payment' | 'Deposit Charge' | 'Refund';

export interface LedgerEntry {
  id: string;
  tenantId: string;
  unitId: string;
  date: string;
  type: LedgerEntryType;
  amount: number; // Charges are positive, payments are negative, or vice-versa. Let's make Charge positive (+) and Payment negative (-) so standard formula is: Balance = Sum of amounts.
  balance: number; // Running balance after this entry
  referenceId?: string; // paymentId or generic id
  notes?: string;
}

export type PaymentMethod = 'EVC Plus' | 'Zaad' | 'Cash' | 'Bank Transfer' | 'Manual';

export interface Payment {
  id: string;
  tenantId: string;
  unitId: string;
  propertyId: string;
  date: string;
  amount: number;
  paymentMethod: PaymentMethod;
  collector: string;
  referenceNumber: string;
  notes?: string;
}

export interface Receipt {
  id: string;
  paymentId: string;
  receiptNumber: string;
  tenantId: string;
  unitId: string;
  propertyId: string;
  date: string;
  amount: number;
  paymentMethod: PaymentMethod;
  collector: string;
  notes?: string;
}

export type MaintenanceCategory = 'Plumbing' | 'Electrical' | 'Structural' | 'Painting' | 'Appliance' | 'Other';
export type MaintenancePriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type MaintenanceStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface MaintenanceUpdate {
  id: string;
  date: string;
  comment: string;
  statusBefore: MaintenanceStatus;
  statusAfter: MaintenanceStatus;
  updatedBy: string;
}

export interface MaintenanceTicket {
  id: string;
  title: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  unitId: string;
  propertyId: string;
  description: string;
  dateReported: string;
  assignedTechnician: string;
  estimatedCost: number;
  finalCost: number;
  status: MaintenanceStatus;
  updates: MaintenanceUpdate[];
}

export interface Notification {
  id: string;
  type: 'Overdue' | 'Due Soon' | 'Maintenance' | 'System';
  title: string;
  titleSo: string;
  message: string;
  messageSo: string;
  date: string;
  isRead: boolean;
  link: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Viewing Scheduled' | 'Applied' | 'Approved' | 'Rejected' | 'Converted';

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  propertyId: string;
  unitId?: string;
  message: string;
  status: LeadStatus;
  date: string;
  notes?: string;
}

export interface RentalApplication {
  id: string;
  name: string;
  phone: string;
  email?: string;
  idReference?: string;
  propertyId: string;
  unitId: string;
  monthlyIncome: number;
  status: LeadStatus;
  date: string;
  notes?: string;
}
