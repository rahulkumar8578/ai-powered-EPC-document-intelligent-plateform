# AI-Powered EPC Document Intelligence Platform

> An AI-powered Document Intelligence Platform for Engineering, Procurement, and Construction (EPC) projects that enables smart document management, semantic search, AI-powered assistance, compliance monitoring, risk analysis, and executive reporting.

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB)
![Vite](https://img.shields.io/badge/Bundler-Vite-646CFF)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![Express](https://img.shields.io/badge/API-Express-black)

---

# Table of Contents

- Overview
- Features
- Technology Stack
- System Architecture
- Project Structure
- Installation
- Running the Project
- Environment Variables
- Available Scripts
- Platform Modules
- API Overview
- Future Enhancements
- Contributors
- License

---

# Overview

Engineering, Procurement and Construction (EPC) projects generate thousands of documents including drawings, contracts, RFIs, specifications, inspection reports, compliance documents and technical manuals.

Finding information from these documents manually consumes significant time and increases project risks.

The AI-Powered EPC Document Intelligence Platform solves this challenge by providing intelligent document management with AI-powered search, document analysis, risk identification and compliance monitoring.

The platform helps engineers, project managers and decision-makers quickly access project information through an intuitive web interface.

---

# Key Features

## Smart Dashboard

- Project overview
- Document statistics
- Recent activities
- AI insights
- Executive summary

---

## Document Management

- Upload EPC documents
- Organize by project
- Document library
- Preview documents
- Version management
- Metadata storage

---

## AI Chat Assistant

- Ask questions about project documents
- Context-aware responses
- Semantic document search
- Intelligent recommendations
- Technical assistance

---

## OCR Support

- Extract text from scanned documents
- Search scanned PDFs
- Image text recognition

---

## Compliance Monitoring

- Compliance checklist
- Missing document detection
- Policy verification
- Standards comparison

---

## Risk Analysis

- Identify project risks
- Delay prediction
- Missing approvals
- Safety observations
- Risk dashboard

---

## Executive Reporting

- Generate project summaries
- AI-generated insights
- Downloadable reports
- Project health analysis

---

# Technology Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide Icons
- Motion

---

## Backend

- Node.js
- Express.js
- TypeScript

---

## Database

- SQLite (Prototype)

---

## Authentication

- JWT Authentication
- bcrypt Password Hashing

---

## AI Services

- Google Generative AI
- Semantic Search
- Retrieval-Augmented Responses (Prototype)

---

## File Upload

- Multer

---

# System Architecture

```
                 +-------------------------+
                 |      User Browser       |
                 +------------+------------+
                              |
                              |
                    React + Vite Frontend
                              |
                 REST API / HTTP Requests
                              |
                    Express + Node Backend
                              |
        +----------+----------+----------+
        |                     |          |
        |                     |          |
   SQLite Database      AI Services   File Storage
        |                     |          |
        +----------+-----------+----------+
                   |
           Project Intelligence
```

---

# Project Structure

```
ai-powered-epc-document-intelligence-platform/

│
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
│
├── server/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   ├── services/
│   └── controllers/
│
├── uploads/
│
├── public/
│
├── assets/
│
├── package.json
├── server.ts
├── vite.config.ts
├── tsconfig.json
└── README.md
```

---

# Installation

## 1. Clone Repository

```bash
git clone https://github.com/shashiranjankumarshashi32-source/EPC-Document-Intelligence.git

cd epc-document-intelligence
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Create a `.env` file.

Example:

```env
PORT=3000

JWT_SECRET=your_secret_key

GOOGLE_API_KEY=your_google_api_key

DATABASE_URL=database.sqlite
```

---

## 4. Start Development Server

```bash
npm run dev
```

---

The application will start at

```
http://localhost:3000
```

---

# Production Build

```bash
npm run build
```

Start production server

```bash
npm start
```

---

# Available Scripts

| Command | Description |
|----------|-------------|
| npm run dev | Start development server |
| npm run build | Create production build |
| npm start | Run production server |
| npm run lint | Type checking |

---

# Platform Modules

## Dashboard

Displays:

- Active Projects
- Uploaded Documents
- AI Insights
- Recent Activities

---

## Document Library

Supports:

- PDF Upload
- Search
- Categorization
- Preview
- Metadata

---

## AI Chat

Users can ask:

- What risks exist?
- Find contract clauses.
- Show electrical drawings.
- Summarize project.
- List pending approvals.

---

## Compliance Center

Checks:

- Mandatory documents
- Standards
- Missing approvals
- Audit readiness

---

## Risk Dashboard

Provides

- High Risk Items
- Medium Risk Items
- Delay Indicators
- Safety Alerts

---

## Reporting

Generate:

- Executive Reports
- Project Summary
- Compliance Report
- Risk Report

---

# Typical Workflow

```
Upload Documents

        ↓

OCR Processing

        ↓

Metadata Extraction

        ↓

Store in Database

        ↓

AI Analysis

        ↓

Risk Detection

        ↓

Compliance Validation

        ↓

AI Chat

        ↓

Executive Dashboard
```

---

# API Overview

## Authentication

```
POST /api/login

POST /api/register
```

---

## Documents

```
GET /api/documents

POST /api/upload

DELETE /api/document/:id
```

---

## AI

```
POST /api/chat

POST /api/search

POST /api/summarize
```

---

## Compliance

```
GET /api/compliance
```

---

## Risks

```
GET /api/risks
```

---

# Future Enhancements

- AI-powered contract comparison
- BIM integration
- Primavera P6 integration
- Microsoft Project integration
- Auto document classification
- Voice-enabled AI assistant
- Mobile application
- Real-time collaboration
- Advanced RAG pipeline
- Multi-language support

---

# Security Features

- JWT Authentication
- Password Hashing
- Secure File Upload
- API Validation
- Role-Based Access Control
- Environment Variable Protection

---

# Performance

- Fast Vite Development Server
- Lazy Loading
- Optimized React Rendering
- Efficient API Requests
- Lightweight SQLite Database

---

# Contributors

Developed as an AI-powered EPC Document Intelligence Platform .

Contributions, feature requests and improvements are welcome.

---

# License

This project is licensed under the MIT License.

---

# Acknowledgements

Special thanks to the open-source community and the developers of:

- React
- Vite
- TypeScript
- Express
- Tailwind CSS
- SQLite
- Google AI

---

## Author

**Shashi Ranjan Kumar**

BE Computer Science Engineering  
Aarupadai Veedu Institute of Technology (AVIT), Chennai

---

⭐ If you found this project useful, consider giving it a star on GitHub.