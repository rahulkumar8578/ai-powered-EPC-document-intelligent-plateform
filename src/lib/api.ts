const API_BASE = '/api';

async function apiFetch(url: string, options: RequestInit = {}) {
  return fetch(url, {
    ...options,
    credentials: 'include',
  });
}

function getHeaders() {
  const token = localStorage.getItem('epc_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth
  async login(body: any) {
    const res = await apiFetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Login failed' }));
      throw new Error(err.message || 'Login failed');
    }
    return res.json();
  },

  async register(body: any) {
    const res = await apiFetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Registration failed' }));
      throw new Error(err.message || 'Registration failed');
    }
    return res.json();
  },

  async getMe() {
    const res = await apiFetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Session expired');
    return res.json();
  },

  // Dashboard
  async getDashboardStats() {
    const res = await apiFetch(`${API_BASE}/dashboard`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load dashboard metrics');
    return res.json();
  },

  // Projects
  async getProjects() {
    const res = await apiFetch(`${API_BASE}/projects`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load projects');
    return res.json();
  },

  async createProject(body: any) {
    const res = await apiFetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Failed to create project');
    return res.json();
  },

  // Documents
  async getDocuments(projectId?: string) {
    const url = projectId ? `${API_BASE}/documents?projectId=${projectId}` : `${API_BASE}/documents`;
    const res = await apiFetch(url, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch documents');
    return res.json();
  },

  async getDocumentById(id: string) {
    const res = await apiFetch(`${API_BASE}/documents/${id}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch document details');
    return res.json();
  },

  async uploadDocument(formData: FormData) {
    const token = localStorage.getItem('epc_token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await apiFetch(`${API_BASE}/documents/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const text = await res.text();
      console.error("Non-JSON response from server during document upload:", text);
      throw new Error(`Server returned an unexpected response format (HTML/Fallback): ${res.status} ${res.statusText}`);
    }

    const data = await res.json().catch((err) => {
      console.error("Failed to parse JSON response:", err);
      throw new Error("Failed to parse server intelligence index.");
    });

    if (!res.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    return data;
  },

  async deleteDocument(id: string) {
    const res = await apiFetch(`${API_BASE}/documents/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete document');
    return res.json();
  },

  // AI Operations
  async chatWithAI(body: { documentId: string; question: string; history: any[] }) {
    const res = await apiFetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'AI Chat failed' }));
      throw new Error(err.message || 'AI Chat failed');
    }
    return res.json();
  },

  async searchSemantic(body: { query: string; projectId?: string }) {
    const res = await apiFetch(`${API_BASE}/ai/search`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Semantic search query failed');
    return res.json();
  },

  async generateReport(projectId: string) {
    const res = await apiFetch(`${API_BASE}/ai/report`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ projectId }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Report compile failed' }));
      throw new Error(err.message || 'Report compile failed');
    }
    return res.json();
  },

  async updateRiskStatus(riskId: string, status: string) {
    const res = await apiFetch(`${API_BASE}/ai/risk/${riskId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update risk status');
    return res.json();
  }
};
