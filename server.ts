import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

import { db } from './server/db.js';
import { analyzeDocumentText, chatWithDocument, semanticSearch, generateExecutiveReport } from './server/gemini.js';
import { extractTextFromFile } from './server/fileProcessor.js';
import { authMiddleware, AuthenticatedRequest } from './server/authMiddleware.js';

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'epc-super-secret-key-2026';

// Middleware
app.use(express.json());

// Set up upload directories
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// API ROUTES

// --- 1. Authentication ---

app.post('/api/auth/register', (req, res) => {
  const { email, password, name, role } = req.body;

  if (!email || !password || !name) {
    res.status(400).json({ message: 'Email, password, and name are required' });
    return;
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    res.status(400).json({ message: 'Email already registered' });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newUser = db.createUser({
    email,
    passwordHash,
    name,
    role: role || 'Viewer'
  });

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  db.logActivity(newUser.id, newUser.name, 'User Registered', `Account created with role: ${newUser.role}`);

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required' });
    return;
  }

  const user = db.getUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  db.logActivity(user.id, user.name, 'User Login', 'User successfully logged in via credentials.');

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt
    }
  });
});

app.get('/api/auth/me', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

// --- 2. Dashboard ---

app.get('/api/dashboard', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  const docs = db.getDocuments();
  const risks = db.getRisks();
  const activities = db.getActivities();

  // Metrics calculations
  const totalDocuments = docs.length;
  const totalRisks = risks.filter(r => r.status === 'Open').length;
  const compliantCount = db.getCompliance().filter(c => c.status === 'Compliant').length;
  const totalComplianceChecked = db.getCompliance().length;

  const averageComplianceScore = totalComplianceChecked > 0 
    ? Math.round((compliantCount / totalComplianceChecked) * 100) 
    : 100;

  // Average risk score across documents
  const averageRiskScore = docs.length > 0
    ? Math.round(docs.reduce((acc, d) => acc + d.riskScore, 0) / docs.length)
    : 0;

  // Project health ratio
  const goodCount = docs.filter(d => d.projectHealth === 'Good').length;
  const poorCount = docs.filter(d => d.projectHealth === 'Poor').length;
  const projectHealth = docs.length === 0 
    ? 'Good' 
    : (poorCount > docs.length / 3) ? 'Poor' : (goodCount > docs.length / 2) ? 'Good' : 'Fair';

  // Pending Reviews
  const pendingReviews = docs.filter(d => d.status === 'Pending').length;

  res.json({
    totalDocuments,
    totalRisks,
    complianceScore: averageComplianceScore,
    projectHealth,
    riskScore: averageRiskScore,
    pendingReviews,
    activities: activities.slice(0, 10)
  });
});

// --- 3. Documents ---

app.get('/api/documents', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  const projectId = req.query.projectId as string;
  let docs = db.getDocuments();

  if (projectId) {
    docs = docs.filter(d => d.projectId === projectId);
  }

  res.json(docs);
});

app.get('/api/documents/:id', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  const doc = db.getDocumentById(req.params.id);
  if (!doc) {
    res.status(404).json({ message: 'Document not found' });
    return;
  }

  const risks = db.getRisksByDocumentId(doc.id);
  const compliance = db.getComplianceByDocumentId(doc.id);

  res.json({
    ...doc,
    risks,
    compliance
  });
});

app.post('/api/documents/upload', authMiddleware as any, (req, res, next) => {
  console.log("Upload request received, processing file via multer...");
  upload.single('file')(req, res, (err) => {
    if (err) {
      console.error("Multer file upload error:", err);
      return res.status(400).json({ message: 'File upload failed', error: err.message });
    }
    next();
  });
}, async (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    console.error("Upload error: No file uploaded");
    res.status(400).json({ message: 'No file uploaded' });
    return;
  }

  const { title, description, projectId } = req.body;
  console.log(`Document metadata received: title="${title}", description="${description}", projectId="${projectId}"`);

  if (!projectId) {
    console.error("Upload error: Project ID is required");
    res.status(400).json({ message: 'Project ID is required' });
    return;
  }

  const fileType = req.file.originalname.endsWith('.pdf') ? 'PDF' : req.file.originalname.endsWith('.docx') ? 'DOCX' : 'TXT';
  const fileSize = Math.round(req.file.size / 1024); // KB
  console.log(`Processing file: name="${req.file.originalname}", size=${fileSize}KB, type=${fileType}`);

  try {
    // 1. Create document in pending state
    const doc = db.createDocument({
      title: title || req.file.originalname,
      description: description || 'No description provided.',
      fileType,
      fileSize,
      textContent: '',
      projectId,
      uploadedBy: req.user!.id
    });

    db.logActivity(req.user!.id, req.user!.name, 'Document Upload Started', `Uploading ${req.file.originalname}`);

    // 2. OCR / Text Extraction
    const extractedText = await extractTextFromFile(req.file.path, req.file.originalname, req.file.mimetype);

    // 3. Trigger Gemini Intelligence Analysis
    const analysis = await analyzeDocumentText(extractedText, doc.title);

    // 4. Update document with analysis details
    const updatedDoc = db.updateDocument(doc.id, {
      textContent: extractedText,
      status: 'Processed',
      riskScore: analysis.riskScore,
      complianceScore: analysis.complianceScore,
      projectHealth: analysis.projectHealth as any
    });

    // 5. Store parsed risks
    if (analysis.risks && Array.isArray(analysis.risks)) {
      for (const r of analysis.risks) {
        db.createRisk({
          documentId: doc.id,
          category: r.category,
          level: r.level,
          description: r.description,
          recommendation: r.recommendation,
          priority: r.priority,
          status: 'Open'
        });
      }
    }

    // 6. Store parsed compliance
    if (analysis.compliance && Array.isArray(analysis.compliance)) {
      for (const c of analysis.compliance) {
        db.createComplianceItem({
          documentId: doc.id,
          clauseName: c.clauseName,
          status: c.status,
          percentage: c.percentage,
          details: c.details
        });
      }
    }

    db.logActivity(req.user!.id, req.user!.name, 'Document Analyzed', `Risk Assessment and Compliance completed for ${doc.title}`);

    // Safely cleanup disk file if wanted, or retain for future audits. Here we keep it simple.
    res.status(201).json(updatedDoc);
  } catch (err: any) {
    console.error("Upload process failed:", err);
    res.status(500).json({ message: 'File processing failed', error: err.message });
  }
});

app.delete('/api/documents/:id', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  const doc = db.getDocumentById(req.params.id);
  if (!doc) {
    res.status(404).json({ message: 'Document not found' });
    return;
  }

  db.deleteDocument(req.params.id);
  db.logActivity(req.user!.id, req.user!.name, 'Document Deleted', `Deleted document: ${doc.title}`);

  res.json({ message: 'Document and analysis successfully removed' });
});

// --- 4. AI Hub & Operations ---

app.post('/api/ai/chat', authMiddleware as any, async (req: AuthenticatedRequest, res) => {
  const { documentId, question, history } = req.body;

  if (!documentId || !question) {
    res.status(400).json({ message: 'Document ID and question are required' });
    return;
  }

  const doc = db.getDocumentById(documentId);
  if (!doc) {
    res.status(404).json({ message: 'Document not found' });
    return;
  }

  try {
    const answer = await chatWithDocument(doc.title, doc.textContent, history || [], question);
    
    // Store message in chat database
    db.createChatMessage(req.user!.id, documentId, question, answer);
    db.logActivity(req.user!.id, req.user!.name, 'Document Chat Query', `Queried AI assistant on document: ${doc.title}`);

    res.json({ answer });
  } catch (err: any) {
    res.status(500).json({ message: 'AI chat response failed', error: err.message });
  }
});

app.post('/api/ai/search', authMiddleware as any, async (req: AuthenticatedRequest, res) => {
  const { query, projectId } = req.body;
  if (!query) {
    res.status(400).json({ message: 'Query is required' });
    return;
  }

  let docs = db.getDocuments();
  if (projectId) {
    docs = docs.filter(d => d.projectId === projectId);
  }

  try {
    const results = await semanticSearch(docs, query);
    res.json(results);
  } catch (err: any) {
    res.status(500).json({ message: 'Semantic search failed', error: err.message });
  }
});

app.post('/api/ai/report', authMiddleware as any, async (req: AuthenticatedRequest, res) => {
  const { projectId } = req.body;
  if (!projectId) {
    res.status(400).json({ message: 'Project ID is required' });
    return;
  }

  const proj = db.getProjectById(projectId);
  if (!proj) {
    res.status(404).json({ message: 'Project not found' });
    return;
  }

  const docs = db.getDocuments().filter(d => d.projectId === projectId);
  if (docs.length === 0) {
    res.status(400).json({ message: 'Cannot generate a report for a project with 0 documents.' });
    return;
  }

  const docIds = docs.map(d => d.id);
  const risks = db.getRisks().filter(r => docIds.includes(r.documentId));
  const compliances = db.getCompliance().filter(c => docIds.includes(c.documentId));

  try {
    const reportText = await generateExecutiveReport(proj, docs, risks, compliances);
    db.logActivity(req.user!.id, req.user!.name, 'Report Generated', `Compiled executive analysis report for ${proj.name}`);
    res.json({ report: reportText });
  } catch (err: any) {
    res.status(500).json({ message: 'Report compile failed', error: err.message });
  }
});

app.put('/api/ai/risk/:id', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  const { status } = req.body;
  if (!['Open', 'Mitigated', 'Ignored'].includes(status)) {
    res.status(400).json({ message: 'Invalid status' });
    return;
  }

  db.updateRiskStatus(req.params.id, status);
  res.json({ success: true, message: 'Risk status successfully updated' });
});

// Create project
app.post('/api/projects', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  const { name, description } = req.body;
  if (!name) {
    res.status(400).json({ message: 'Project name is required' });
    return;
  }

  const newProj = db.createProject(name, description || '');
  db.logActivity(req.user!.id, req.user!.name, 'Project Created', `Created project: ${newProj.name}`);
  res.status(201).json(newProj);
});

// Get projects
app.get('/api/projects', authMiddleware as any, (req: AuthenticatedRequest, res) => {
  res.json(db.getProjects());
});


// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Unhandled error in Express:", err);
  res.status(err.status || err.statusCode || 500).json({
    message: err.message || "Internal Server Error",
    error: process.env.NODE_ENV !== "production" ? err : {}
  });
});

// FRONTEND DEV / PROD INTEGRATION (Vite Middleware)

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
