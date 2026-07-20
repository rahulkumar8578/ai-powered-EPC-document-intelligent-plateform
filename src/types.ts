export interface User {
  id: string;
  email: string;
  name: string;
  role: 'Admin' | 'Engineer' | 'Compliance' | 'Viewer';
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Archived';
  createdAt: string;
}

export interface Document {
  id: string;
  title: string;
  description: string;
  fileType: 'PDF' | 'DOCX' | 'TXT';
  fileSize: number;
  status: 'Pending' | 'Processed' | 'Failed';
  textContent: string;
  riskScore: number;
  complianceScore: number;
  projectHealth: 'Good' | 'Fair' | 'Poor';
  projectId: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Risk {
  id: string;
  documentId: string;
  category: 'Contract' | 'Safety' | 'Compliance' | 'Engineering' | 'Financial' | 'Delay';
  level: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  recommendation: string;
  priority: 'Immediate' | 'High' | 'Routine';
  status: 'Open' | 'Mitigated' | 'Ignored';
  createdAt: string;
}

export interface ComplianceItem {
  id: string;
  documentId: string;
  clauseName: string;
  status: 'Compliant' | 'Non-Compliant' | 'Missing';
  percentage: number;
  details: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface ChatHistoryMessage {
  role: 'user' | 'model';
  message: string;
}
