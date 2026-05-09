export interface Brokerage {
  id: string;
  name: string;
  visibilityToggle: boolean;
  maxDeveloperNodes: number;
  adminEmail: string;
  companyAddress?: string;
  officeLandline?: string;
  adminMobileNumber?: string;
  adminFirstName?: string;
  adminLastName?: string;
  primaryColor?: string;
  accentColor?: string;
  secondaryColor?: string;
  neutralColor?: string;
  logoUrl?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'super_admin' | 'brokerage_admin' | 'director' | 'manager' | 'agent';
  brokerageId: string;
  managerUid: string | null;
  directorUid: string | null;
  agencyId?: string;
}

export interface DeveloperNode {
  id: string;
  brokerageId: string;
  developerName: string;
  grossRate: number;
  agentSplit: number;
  managerSplit: number;
  directorSplit: number;
}

export type DealStatus = 
  | 'DRAFT' 
  | 'PENDING_MANAGER' 
  | 'PENDING_DIRECTOR' 
  | 'PENDING_BROKERAGE' 
  | 'REVISION_REQUESTED' 
  | 'action_required'
  | 'APPROVED_FINAL'
  | 'REJECTED'
  | 'SETTLED';

export interface AuditTrailEntry {
  action: string;
  role: string;
  timestamp: any;
  comment: string;
}

export interface Deal {
  id: string;
  brokerageId: string;
  agencyId?: string;
  agentUid: string;
  agentName?: string; // Added for convenience in dashboards
  managerUid: string;
  directorUid: string;
  developerNodeId: string;
  developerName?: string;
  clientName?: string;
  totalContractPrice: number;
  grossCommission?: number; // Added for financial calculations
  status: DealStatus;
  currentHandlerRole: string;
  revisionReason?: string;
  auditTrail: AuditTrailEntry[];
  voucherUrl?: string;
  receiptUrl?: string;
  financials?: {
    agentCut: number;
    houseCut: number;
    managerCut: number;
    directorCut: number;
  };
  managerSignedAt?: any;
  directorSignedAt?: any;
  kickbackReason?: string;
  kickbackCount?: number;
  createdAt?: any;
}
