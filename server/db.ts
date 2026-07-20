import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

// Table interfaces
export interface User {
  id: string;
  email: string;
  passwordHash: string;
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
  fileSize: number; // in KB
  status: 'Pending' | 'Processed' | 'Failed';
  textContent: string;
  riskScore: number; // 0 - 100
  complianceScore: number; // 0 - 100
  projectHealth: 'Good' | 'Fair' | 'Poor';
  projectId: string;
  uploadedBy: string; // user ID
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  documentId: string;
  userId: string;
  question: string;
  answer: string;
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

export interface DatabaseSchema {
  users: User[];
  projects: Project[];
  documents: Document[];
  chats: ChatMessage[];
  risks: Risk[];
  compliance: ComplianceItem[];
  activities: Activity[];
}

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

class DatabaseEngine {
  private schema: DatabaseSchema = {
    users: [],
    projects: [],
    documents: [],
    chats: [],
    risks: [],
    compliance: [],
    activities: [],
  };

  constructor() {
    this.init();
  }

  private init() {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.schema = JSON.parse(raw);
      } catch (err) {
        console.error('Error loading database, resetting to default.', err);
        this.seed();
      }
    } else {
      this.seed();
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.schema, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database:', err);
    }
  }

  private seed() {
    const salt = bcrypt.genSaltSync(10);
    const adminPasswordHash = bcrypt.hashSync('admin123', salt);
    const engineerPasswordHash = bcrypt.hashSync('engineer123', salt);

    const defaultUsers: User[] = [
      {
        id: 'user-admin',
        email: 'admin@epc-intel.com',
        passwordHash: adminPasswordHash,
        name: 'Alex Mercer',
        role: 'Admin',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-engineer',
        email: 'engineer@epc-intel.com',
        passwordHash: engineerPasswordHash,
        name: 'Sarah Connor',
        role: 'Engineer',
        createdAt: new Date().toISOString(),
      },
    ];

    const defaultProjects: Project[] = [
      {
        id: 'proj-1',
        name: 'Neom Horizon Offshore Platform',
        description: 'EPC Document analysis and risk vetting for the Saudi Horizon offshore oil & gas rigs.',
        status: 'Active',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'proj-2',
        name: 'Queensland Clean Hydrogen Facility',
        description: 'Green hydrogen plant environmental assessment and construction contract compliance.',
        status: 'Active',
        createdAt: new Date().toISOString(),
      },
    ];

    const defaultDocs: Document[] = [
      {
        id: 'doc-1',
        title: 'Offshore Drilling Contract - Section 4.pdf',
        description: 'Liability, force majeure, and delay claims for the offshore rigs.',
        fileType: 'PDF',
        fileSize: 1240,
        status: 'Processed',
        textContent: `SECTION 4: LIABILITY, FORCE MAJEURE AND DELAYS
4.1 Force Majeure: Neither party shall be liable for any failure to perform its obligations under this Contract if such performance is prevented, hindered or delayed by an event of Force Majeure. Force Majeure shall mean act of God, war, riot, civil commotion, strike, lockout, labor disputes, epidemic, fire, flood, hurricane, or government restriction.
4.2 Notice: The affected party shall notify the other party in writing within 48 hours of the occurrence of the Force Majeure event. Failure to provide timely notice shall forfeit the right to claim Force Majeure relief.
4.3 Delays & Penalties: Contractor shall pay Liquidated Damages of $50,000 per day for each day of delay beyond the scheduled completion date (December 31, 2027), subject to a maximum cap of 15% of the Total Contract Value.
4.4 Limitation of Liability: Except in cases of gross negligence or willful misconduct, the maximum aggregate liability of Contractor to Owner for all claims of any kind shall be capped at 100% of the Total Contract Value. Consequential and indirect damages are strictly excluded.`,
        riskScore: 72,
        complianceScore: 85,
        projectHealth: 'Fair',
        projectId: 'proj-1',
        uploadedBy: 'user-admin',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        id: 'doc-2',
        title: 'H2-Production HSE Safety Standards.docx',
        description: 'Hydrogen storage safety procedures and plant compliance clauses.',
        fileType: 'DOCX',
        fileSize: 850,
        status: 'Processed',
        textContent: `HYDROGEN SAFETY & COMPLIANCE STANDARD OPERATING PROCEDURES
1.0 STORAGE PROTOCOLS: All hydrogen storage vessels must maintain operating pressure within 350-700 bar. Pressure relief valves must be inspected every 90 days. Failure to perform inspection is a class-A safety compliance violation.
2.0 DETECTORS: Leak detectors must be placed at 2-meter intervals around high-pressure pipelines. Optical flame detectors are mandatory in compressor enclosures.
3.0 TRAINING: All personnel operating in Zone 1 / Zone 2 hazardous areas must hold valid ISO-26262/HAZOP certifications.
4.0 COMPLIANCE: Adherence to ASME B31.12 Hydrogen Piping and Pipelines standards is mandatory. Deviations must be approved by the Head of Compliance.`,
        riskScore: 15,
        complianceScore: 98,
        projectHealth: 'Good',
        projectId: 'proj-2',
        uploadedBy: 'user-engineer',
        createdAt: new Date().toISOString(),
      },
    ];

    const defaultRisks: Risk[] = [
      {
        id: 'risk-1',
        documentId: 'doc-1',
        category: 'Contract',
        level: 'High',
        description: 'Liquidated damages of $50,000 per day represents a significant cashflow risk for project delays.',
        recommendation: 'Negotiate to lower the daily penalty to $20,000/day or tie the liquidated damages directly to actual proven losses.',
        priority: 'High',
        status: 'Open',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'risk-2',
        documentId: 'doc-1',
        category: 'Delay',
        level: 'Critical',
        description: 'Extremely tight notice period (48 hours) for Force Majeure. Failure to notify within 48 hours forfeits relief.',
        recommendation: 'Request extending the Force Majeure notice window from 48 hours to 7 business days to ensure administrative feasibility.',
        priority: 'Immediate',
        status: 'Open',
        createdAt: new Date().toISOString(),
      },
    ];

    const defaultCompliance: ComplianceItem[] = [
      {
        id: 'comp-1',
        documentId: 'doc-1',
        clauseName: 'Force Majeure Notice Window',
        status: 'Compliant',
        percentage: 100,
        details: 'The document explicitly covers Force Majeure definition and notice protocols, matching global EPC standards.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'comp-2',
        documentId: 'doc-1',
        clauseName: 'Indemnity Cap & Consequential Damages',
        status: 'Compliant',
        percentage: 100,
        details: 'Correctly excludes consequential/indirect damages and includes a standard liability cap of 100% of Contract Value.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'comp-3',
        documentId: 'doc-2',
        clauseName: 'ASME B31.12 Hydrogen Pipeline Standard',
        status: 'Compliant',
        percentage: 100,
        details: 'Section 4.0 explicitly references and enforces compliance with ASME B31.12.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'comp-4',
        documentId: 'doc-2',
        clauseName: 'Daily Pressure Relief Valve Integrity Logs',
        status: 'Missing',
        percentage: 0,
        details: 'While 90-day physical inspection is covered, there is no mention of daily computerized logging of pressures and relief trigger states.',
        createdAt: new Date().toISOString(),
      },
    ];

    const defaultActivities: Activity[] = [
      {
        id: 'act-1',
        userId: 'user-admin',
        userName: 'Alex Mercer',
        action: 'User Login',
        details: 'Logged in from security console IP 10.220.14.99.',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'act-2',
        userId: 'user-admin',
        userName: 'Alex Mercer',
        action: 'Document Uploaded',
        details: 'Uploaded offshore drilling contract and triggered risk vetting.',
        createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
      },
    ];

    this.schema.users = defaultUsers;
    this.schema.projects = defaultProjects;
    this.schema.documents = defaultDocs;
    this.schema.risks = defaultRisks;
    this.schema.compliance = defaultCompliance;
    this.schema.activities = defaultActivities;

    this.save();
  }

  // User Actions
  getUsers() { return this.schema.users; }
  getUserById(id: string) { return this.schema.users.find(u => u.id === id); }
  getUserByEmail(email: string) { return this.schema.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  createUser(user: Omit<User, 'id' | 'createdAt'>) {
    const newUser: User = {
      ...user,
      id: `user-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.schema.users.push(newUser);
    this.save();
    return newUser;
  }

  // Project Actions
  getProjects() { return this.schema.projects; }
  getProjectById(id: string) { return this.schema.projects.find(p => p.id === id); }
  createProject(name: string, description: string) {
    const newProj: Project = {
      id: `proj-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    this.schema.projects.push(newProj);
    this.save();
    return newProj;
  }

  // Document Actions
  getDocuments() { return this.schema.documents; }
  getDocumentById(id: string) { return this.schema.documents.find(d => d.id === id); }
  createDocument(doc: Omit<Document, 'id' | 'createdAt' | 'status' | 'riskScore' | 'complianceScore' | 'projectHealth'>) {
    const newDoc: Document = {
      ...doc,
      id: `doc-${Math.random().toString(36).substr(2, 9)}`,
      status: 'Pending',
      riskScore: 0,
      complianceScore: 0,
      projectHealth: 'Good',
      createdAt: new Date().toISOString(),
    };
    this.schema.documents.push(newDoc);
    this.save();
    return newDoc;
  }
  updateDocument(id: string, updates: Partial<Document>) {
    const index = this.schema.documents.findIndex(d => d.id === id);
    if (index !== -1) {
      this.schema.documents[index] = { ...this.schema.documents[index], ...updates };
      this.save();
      return this.schema.documents[index];
    }
    return null;
  }
  deleteDocument(id: string) {
    this.schema.documents = this.schema.documents.filter(d => d.id !== id);
    this.schema.risks = this.schema.risks.filter(r => r.documentId !== id);
    this.schema.compliance = this.schema.compliance.filter(c => c.documentId !== id);
    this.schema.chats = this.schema.chats.filter(c => c.documentId !== id);
    this.save();
    return true;
  }

  // Risk Actions
  getRisks() { return this.schema.risks; }
  getRisksByDocumentId(docId: string) { return this.schema.risks.filter(r => r.documentId === docId); }
  createRisk(risk: Omit<Risk, 'id' | 'createdAt'>) {
    const newRisk: Risk = {
      ...risk,
      id: `risk-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.schema.risks.push(newRisk);
    this.save();
    return newRisk;
  }
  updateRiskStatus(id: string, status: 'Open' | 'Mitigated' | 'Ignored') {
    const r = this.schema.risks.find(x => x.id === id);
    if (r) {
      r.status = status;
      this.save();
    }
  }

  // Compliance Actions
  getCompliance() { return this.schema.compliance; }
  getComplianceByDocumentId(docId: string) { return this.schema.compliance.filter(c => c.documentId === docId); }
  createComplianceItem(item: Omit<ComplianceItem, 'id' | 'createdAt'>) {
    const newItem: ComplianceItem = {
      ...item,
      id: `comp-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.schema.compliance.push(newItem);
    this.save();
    return newItem;
  }

  // Chat Actions
  getChats() { return this.schema.chats; }
  getChatsByDocumentId(docId: string) { return this.schema.chats.filter(c => c.documentId === docId); }
  createChatMessage(userId: string, documentId: string, question: string, answer: string) {
    const newMsg: ChatMessage = {
      id: `chat-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      documentId,
      question,
      answer,
      createdAt: new Date().toISOString(),
    };
    this.schema.chats.push(newMsg);
    this.save();
    return newMsg;
  }

  // Activity Actions
  getActivities() { return this.schema.activities; }
  logActivity(userId: string, userName: string, action: string, details: string) {
    const newAct: Activity = {
      id: `act-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userName,
      action,
      details,
      createdAt: new Date().toISOString(),
    };
    this.schema.activities.unshift(newAct);
    if (this.schema.activities.length > 100) {
      this.schema.activities = this.schema.activities.slice(0, 100);
    }
    this.save();
    return newAct;
  }
}

export const db = new DatabaseEngine();
