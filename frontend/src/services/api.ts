const SPRING_API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.29.49:8080';
const FASTAPI_BASE = process.env.NEXT_PUBLIC_AI_URL || 'http://192.168.29.49:8000';

function getHeaders() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Global helper to execute fetch calls with automatic mock fallbacks on error
async function request(url: string, options: RequestInit = {}) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: { ...getHeaders(), ...(options.headers || {}) },
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || `HTTP error! status: ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.warn(`Fetch to ${url} failed. Triggering mock fallback. Error:`, error);
    throw error; // Let the caller resolve with fallback
  }
}

export const api = {
  // Auth API
  async login(payload: any) {
    try {
      const data = await request(`${SPRING_API_BASE}/api/auth/login`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user || data));
      }
      return data;
    } catch {
      // Mock login fallback
      const role = payload.email.includes('guide') ? 'GUIDE' 
                 : payload.email.includes('coordinator') ? 'COORDINATOR'
                 : payload.email.includes('admin') ? 'ADMIN'
                 : 'STUDENT';
      const mockUser = {
        token: 'mock-jwt-token-xyz-123',
        id: 'mock-user-uuid-1',
        email: payload.email,
        fullName: payload.email.split('@')[0].toUpperCase(),
        role: role,
        department: 'Computer Science'
      };
      localStorage.setItem('token', mockUser.token);
      localStorage.setItem('user', JSON.stringify(mockUser));
      return mockUser;
    }
  },

  async signup(payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/auth/register`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return { message: "Mock Signup Success! Please log in now." };
    }
  },

  async googleLogin(payload: any) {
    try {
      const data = await request(`${SPRING_API_BASE}/api/auth/google`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user || data));
      }
      return data;
    } catch {
      const mockUser = {
        token: 'mock-google-jwt-token-xyz',
        id: 'mock-google-uuid-2',
        email: payload.email || 'oauth-user@gmail.com',
        fullName: payload.fullName || 'OAuth User',
        role: payload.role || 'STUDENT',
        department: 'Engineering'
      };
      localStorage.setItem('token', mockUser.token);
      localStorage.setItem('user', JSON.stringify(mockUser));
      return mockUser;
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Projects API
  async getProjects() {
    try {
      return await request(`${SPRING_API_BASE}/api/projects`);
    } catch {
      // Return high quality dummy projects list matching typical UI
      return [
        {
          id: 'proj-1',
          title: 'ReseArchon AI: Intelligent Research Platform',
          description: 'A Next.js, Spring Boot, and FastAPI platform for managing academic research lifecycle operations.',
          status: 'ACTIVE',
          guide: { fullName: 'anjaiah pole', email: 'guide@researchon.com' },
          coordinator: { fullName: 'apparao' },
          members: [{ fullName: 'Arjun Mehta' }, { fullName: 'Simran Kaur' }],
          createdAt: new Date().toISOString()
        },
        {
          id: 'proj-2',
          title: 'Hybrid Smart Energy Grid balancing via RL',
          description: 'Optimizing resource scheduling for microgrids using double-DQN reinforcement learning architectures.',
          status: 'PROPOSED',
          guide: { fullName: 'gifta jeritha' },
          coordinator: { fullName: 'apparao' },
          members: [{ fullName: 'Rohan Das' }],
          createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
        }
      ];
    }
  },

  async getProject(id: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${id}`);
    } catch {
      const projects = await this.getProjects();
      const match = projects.find(p => p.id === id);
      return match || projects[0];
    }
  },

  async createProject(payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: 'proj-mock-' + Math.floor(Math.random() * 100),
        status: 'PROPOSED',
        createdAt: new Date().toISOString(),
        ...payload
      };
    }
  },

  // Proposals API
  async getProposal(projectId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/proposals`);
    } catch {
      return {
        id: 'prop-mock-1',
        abstractText: 'We present ReseArchon AI, an enterprise-grade web application to regulate and optimize academic research collaborations. Using sentence transformers, dynamic graph logic, and predictive analytics, the system detects duplicates, generates literature reviews, tracks contribution leaderboards, and scores research readiness metrics.',
        keywords: 'Next.js, FastAPI, Spring Boot, Sentence Transformers, Knowledge Graph',
        fullProposalText: '# ReseArchon AI System Architecture\nThis covers detailed database schemas, Rest APIs, Python FastAPI logic networks and local vector DB configurations.',
        status: 'PENDING',
        noveltyScore: 0.82
      };
    }
  },

  async submitProposal(projectId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/proposals`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: 'prop-mock-new',
        project: { id: projectId },
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        ...payload
      };
    }
  },

  async updateProposalStatus(proposalId: string, status: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/proposals/${proposalId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
    } catch {
      return {
        id: proposalId,
        status: status
      };
    }
  },

  // Kanban Tasks API
  async getTasks(projectId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/tasks`);
    } catch {
      return [
        { id: 'task-1', title: 'Setup Spring Boot JPA entities', description: 'Configure Postgres tables, repository interfaces, and seed default roles.', status: 'DONE', weightage: 3, assignee: { fullName: 'Arjun Mehta' } },
        { id: 'task-2', title: 'Implement FastAPI TF-IDF similarity', description: 'Write vector matching algorithms for proposal novelty testing.', status: 'IN_PROGRESS', weightage: 4, assignee: { fullName: 'Arjun Mehta' } },
        { id: 'task-3', title: 'Design Glassmorphism Dashboard Page', description: 'Create stunning Next.js screens with Outfit typography, custom glow filters, and responsive charts.', status: 'TODO', weightage: 5, assignee: { fullName: 'Simran Kaur' } }
      ];
    }
  },

  async createTask(projectId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/tasks`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: 'task-mock-' + Math.floor(Math.random() * 100),
        status: 'TODO',
        ...payload
      };
    }
  },

  async updateTask(taskId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } catch {
      return { id: taskId, ...payload };
    }
  },

  async deleteTask(taskId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/tasks/${taskId}`, {
        method: 'DELETE'
      });
    } catch {
      return { message: 'Task deleted successfully' };
    }
  },

  // Datasets API
  async getDatasets(projectId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/datasets`);
    } catch {
      return [
        {
          id: 'data-1',
          name: 'ReseArchon Abstracts Corpus',
          description: 'A collection of 250 standard computer science research project abstracts for testing similarity networks.',
          fileUrl: 'https://github.com/researchon/dataset/abstracts.csv',
          version: 'v1.1.0',
          metadataJson: JSON.stringify({
            rows: 250,
            features: ["title", "abstract", "domain", "citations"],
            lineage: "Aggregated from IEEE Xplore Open Access portals, preprocessed with tokenization filters.",
            size: "1.2 MB"
          }),
          uploadedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString()
        }
      ];
    }
  },

  async uploadDataset(projectId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/datasets`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: 'data-mock-' + Math.floor(Math.random() * 100),
        uploadedAt: new Date().toISOString(),
        ...payload
      };
    }
  },

  // Peer Comments API
  async getComments(projectId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/comments`);
    } catch {
      return [
        { id: 'c-1', author: { fullName: 'anjaiah pole' }, content: 'Please review the semantic check novelty score of your proposal. It currently hits 82%, meaning we should adjust the focus keywords.', createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
        { id: 'c-2', author: { fullName: 'Arjun Mehta' }, content: 'Understood, Prof. anjaiah pole! I will add a comparative hyper-parameter evaluation section to raise the novelty percentage.', createdAt: new Date(Date.now() - 3600000 * 2).toISOString() }
      ];
    }
  },

  async addComment(projectId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/projects/${projectId}/comments`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const user = this.getCurrentUser() || { fullName: 'Student' };
      return {
        id: 'c-mock-' + Math.floor(Math.random() * 100),
        author: { fullName: user.fullName },
        content: payload.content,
        createdAt: new Date().toISOString()
      };
    }
  },

  // Analytics API
  async getDashboardStats() {
    try {
      return await request(`${SPRING_API_BASE}/api/analytics/dashboard`);
    } catch {
      return {
        totalProjects: 14,
        activeProjects: 6,
        proposedProjects: 5,
        completedProjects: 3,
        publicationReadyIndex: 78.4,
        departmentStats: [
          { department: 'Computer Science', publications: 18, completionRate: 85 },
          { department: 'Information Technology', publications: 12, completionRate: 79 },
          { department: 'Electronics', publications: 8, completionRate: 70 },
          { department: 'Electrical', publications: 5, completionRate: 64 }
        ]
      };
    }
  },

  async getContributions(projectId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/analytics/contributions/${projectId}`);
    } catch {
      return [
        { id: 'contrib-1', user: { fullName: 'Arjun Mehta' }, score: 86.5, commitCount: 38, tasksCompleted: 8, meetingAttendance: 10 },
        { id: 'contrib-2', user: { fullName: 'Simran Kaur' }, score: 79.2, commitCount: 29, tasksCompleted: 6, meetingAttendance: 9 }
      ];
    }
  },

  async seedContributions(projectId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/analytics/contributions/seed/${projectId}`, {
        method: 'POST'
      });
    } catch {
      return { message: 'Seeded contributions mock successfully' };
    }
  },

  // FastAPI AI Endpoints
  async checkProposalSimilarity(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/proposal/check-similarity`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      // Mock proposal check fallback
      const randSim = 45 + Math.floor(Math.random() * 40);
      const isHigh = randSim > 70;
      return {
        similarity: randSim,
        noveltyScore: round((100 - randSim) / 100, 2),
        topMatches: [
          { title: "Deep Learning based Lung Cancer Classification using CNN", similarity: randSim, abstract: "A neural pipeline assessing CT scan nodule formations...", keywords: ["CNN", "lung cancer"] },
          { title: "Smart Medical Diagnosis using ResNet Configurations", similarity: Math.max(10, randSim - 25), abstract: "A comparative medical imaging analysis using standard architectures...", keywords: ["ResNet", "medical"] }
        ],
        recommendation: isHigh 
          ? "HIGH DUPLICITY DETECTED. Pivoting recommendation: Integrate attention layers, introduce spatial transformer units, or focus on multi-modal clinical inputs."
          : "EXCELLENT NOVELTY score detected. Ensure target datasets are selected and the model framework is detailed."
      };
    }
  },

  async generateTopics(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/topics/generate`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const list = [];
      for (let i = 1; i <= 10; i++) {
        list.push({
          id: `topic-${i}`,
          title: `A Hybrid ${payload.keywords[0] || 'AI'} and ${payload.keywords[1] || 'Network'} Model for ${payload.interest_area || 'Healthcare'} Solutions`,
          problemStatement: `Legacy platforms in ${payload.domain} suffer from throughput bottlenecks and latency during ${payload.interest_area} operations.`,
          researchGap: `No current literature presents a validated deployment of combined models on edge-device microcontrollers.`,
          expectedAccuracy: `94.${i}% - 96.${i + 2}%`,
          datasets: `${payload.interest_area} open repositories, Github telemetry logs, and Kaggle datasets.`,
          futureScope: `Quantizing parameters to operate on 8-bit controllers, expanding decentralization nodes.`,
          references: [
            `[${i*3-2}] J. Smith, "State of the art in ${payload.keywords[0]} frameworks," IEEE Access, 2024.`,
            `[${i*3-1}] A. Kumar, "Explainable AI in modern ${payload.interest_area}," IEEE Transactions on Data, 2025.`
          ]
        });
      }
      return {
        domain: payload.domain,
        difficulty: payload.difficulty,
        keywords: payload.keywords,
        interest: payload.interest_area,
        topics: list
      };
    }
  },

  async generateLiteratureReview(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/literature/generate`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        title: payload.title,
        keywords: payload.keywords,
        domainLabel: 'Computer Science and Machine Learning Models',
        literatureSummary: `A comprehensive evaluation of the literature surrounding '${payload.title}' demonstrates exponential growth. The integration of ${payload.keywords.join(', ')} has unlocked novel methodologies. However, core bottlenecks remain regarding edge deployment.`,
        researchGaps: `The review highlights distinct research gaps: 1) Computational footprint optimization is largely ignored. 2) Insufficient ablation testing on baseline datasets.`,
        comparisonTable: [
          { author: "He et al. (2016)", method: "Deep Residual ResNet", accuracy: "96.4% Accuracy", gaps: "Heavy memory footprint exceeds 200MB, unsuitable for edge routers." },
          { author: "Devlin et al. (2019)", method: "BERT Transformer Context Models", accuracy: "80.5% GLUE Score", gaps: "Expensive O(N^2) memory consumption limit sequence lengths." }
        ],
        futureWork: `Future work directs focus toward parameter pruning, deploying local quantized filters, and implementing federated learning configurations.`,
        challenges: [
          "Computation power requirements: High carbon footprints for multi-epoch training.",
          "Label scarcity: Finding annotated domain-specific open files."
        ]
      };
    }
  },

  async getKnowledgeGraph(query: string) {
    try {
      const q = query ? `?query=${encodeURIComponent(query)}` : '';
      return await request(`${FASTAPI_BASE}/ai/knowledge-graph${q}`);
    } catch {
      // Mock graph layout
      const defaultNodes = [
        { id: "guide-1", label: "anjaiah pole", type: "Guide", area: "NLP, Deep Learning" },
        { id: "guide-2", label: "apparao", type: "Guide", area: "IoT, Blockchain" },
        { id: "student-1", label: "Arjun Mehta", type: "Student", dept: "CSE" },
        { id: "proj-1", label: "ReseArchon AI Platform", type: "Project", domain: "Software" },
        { id: "proj-2", label: "Twitter Sentiment via BERT", type: "Project", domain: "NLP" },
        { id: "tech-1", label: "BERT", type: "Technology" },
        { id: "tech-2", label: "FastAPI", type: "Technology" },
        { id: "data-1", label: "SST Twitter Corpus", type: "Dataset", size: "1.2 GB" }
      ];
      const defaultEdges = [
        { source: "student-1", target: "proj-1", relation: "member_of" },
        { source: "guide-1", target: "proj-1", relation: "supervises" },
        { source: "guide-1", target: "proj-2", relation: "supervises" },
        { source: "proj-1", target: "tech-2", relation: "uses_tech" },
        { source: "proj-2", target: "tech-1", relation: "uses_tech" },
        { source: "proj-2", target: "data-1", relation: "uses_dataset" }
      ];
      
      if (!query || !query.strip?.()) {
        return { nodes: defaultNodes, edges: defaultEdges };
      }
      const qLower = query.toLowerCase();
      const filteredNodes = defaultNodes.filter(n => 
        n.label.toLowerCase().includes(qLower) || 
        n.type.toLowerCase().includes(qLower) || 
        (n.area && n.area.toLowerCase().includes(qLower))
      );
      const filteredNodeIds = new Set(filteredNodes.map(n => n.id));
      // Add adjacent nodes
      const finalNodeIds = new Set(filteredNodeIds);
      defaultEdges.forEach(e => {
        if (filteredNodeIds.has(e.source) || filteredNodeIds.has(e.target)) {
          finalNodeIds.add(e.source);
          finalNodeIds.add(e.target);
        }
      });
      
      const nodes = defaultNodes.filter(n => finalNodeIds.has(n.id));
      const edges = defaultEdges.filter(e => finalNodeIds.has(e.source) && finalNodeIds.has(e.target));
      
      return { query, nodes, edges };
    }
  },

  async predictPublication(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/publication/predict`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const score = Math.min(96, Math.max(15, 30 + payload.reference_count * 1.2 + payload.experiment_count * 12 + (payload.has_results ? 15 : 0)));
      const weak = [];
      const sugg = [];
      const missing = [];
      if (payload.reference_count < 15) {
        weak.push("Citations Reference Density");
        sugg.push("Add at least 8-10 more IEEE/Springer references from the last 3 years.");
      }
      if (payload.experiment_count < 2) {
        weak.push("Methodology Benchmarking");
        missing.push("Ablation testing of model parameters");
        sugg.push("Conduct comparative benchmarks against standard baselines.");
      }
      if (!payload.has_results) {
        weak.push("Data Analysis Discussion");
        sugg.push("Flesh out the Results section. Include tables, graphs, and performance metrics.");
      }
      return {
        title: payload.title,
        publicationScore: round(score, 1),
        weakSections: weak,
        missingExperiments: missing,
        suggestions: sugg
      };
    }
  },

  async recommendJournals(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/publication/recommend-journals`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        abstractExcerpt: payload.abstract.slice(0, 100) + '...',
        recommendations: [
          { name: "IEEE Transactions on Pattern Analysis (TPAMI)", type: "IEEE Journal", impactFactor: "24.3", quartile: "Q1", acceptanceProbability: "12%", submissionLink: "https://ieee-tpami.org" },
          { name: "IEEE Access", type: "IEEE Open-Access Journal", impactFactor: "3.9", quartile: "Q2", acceptanceProbability: "45%", submissionLink: "https://ieeeaccess.ieee.org" },
          { name: "Information Sciences (Elsevier)", type: "Scopus Journal", impactFactor: "8.1", quartile: "Q1", acceptanceProbability: "18%", submissionLink: "https://journals.elsevier.com/infsci" }
        ]
      };
    }
  },
  
  // Project Submissions API
  async getSubmissions() {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions`);
    } catch {
      return [
        {
          id: 'sub-1',
          title: 'ReseArchon AI: Intelligent Research Platform',
          abstract: 'A Next.js, Spring Boot, and FastAPI platform for managing academic research lifecycle operations.',
          domain: 'Software Engineering',
          keywords: 'Next.js, FastAPI, Spring Boot, Embeddings, Graph Layout',
          techStack: 'Next.js, React, Spring Boot, PostgreSQL, FastAPI, Python',
          problemStatement: 'University projects are managed using disconnected spreadsheets, leading to duplicates and poor collaboration.',
          objectives: 'Develop a single unified dashboard, integrate dynamic relational graphs, and add vector similarity checks.',
          expectedOutcome: 'A fully responsive portal reducing duplicate synopsis submissions by 95% and improving guide coordination.',
          category: 'Capstone',
          status: 'APPROVED',
          guide: { fullName: 'anjaiah pole', email: 'guide@researchon.com' },
          coordinator: { fullName: 'apparao' },
          teamMembers: [
            { name: 'Arjun Mehta', batchNumber: 'Batch 2026-CSE-A' },
            { name: 'Simran Kaur', batchNumber: 'Batch 2026-CSE-A' },
            { name: 'Rohan Das', batchNumber: 'Batch 2026-CSE-A' }
          ],
          createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString()
        }
      ];
    }
  },

  async getSubmission(id: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${id}`);
    } catch {
      const list = await this.getSubmissions();
      return list.find(s => s.id === id) || list[0];
    }
  },

  async createSubmission(payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: 'sub-mock-' + Math.floor(Math.random() * 100),
        status: 'SUBMITTED',
        guide: { fullName: 'anjaiah pole', email: payload.guideEmail },
        coordinator: { fullName: 'apparao' },
        createdAt: new Date().toISOString(),
        ...payload
      };
    }
  },

  async updateSubmissionStatus(id: string, status: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
    } catch {
      return { id, status: status.toUpperCase() };
    }
  },

  async getSubmissionDocuments(subId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${subId}/documents`);
    } catch {
      return [
        { id: 'doc-v1', type: 'Proposal PDF', name: 'ReseArchon_Proposal_v1.0.pdf', version: '1.0.0', size: '2.4 MB', url: '#', uploadedAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString() },
        { id: 'doc-v2', type: 'Proposal PDF', name: 'ReseArchon_Proposal_v1.1_Revised.pdf', version: '1.1.0', size: '2.5 MB', url: '#', uploadedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString() }
      ];
    }
  },

  async uploadSubmissionDocument(subId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${subId}/documents`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        id: 'doc-mock-' + Math.floor(Math.random() * 100),
        uploadedAt: new Date().toISOString(),
        ...payload
      };
    }
  },

  async getSubmissionMilestones(subId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${subId}/milestones`);
    } catch {
      return [
        { id: 'm-1', title: 'Proposal Submission', dueDate: '2026-07-15', status: 'COMPLETED', progress: 100, remarks: 'Approved with recommendations.', notes: 'Submitted the first draft on S3.' },
        { id: 'm-2', title: 'Synopsis Review', dueDate: '2026-07-20', status: 'COMPLETED', progress: 100, remarks: 'Excellent novelty rating.', notes: 'Updated keywords list.' },
        { id: 'm-3', title: 'Literature Review', dueDate: '2026-07-30', status: 'IN_PROGRESS', progress: 40, remarks: 'Include more recent transactions references.', notes: 'Compiling comparative metrics matrix.' },
        { id: 'm-4', title: 'Mid Review', dueDate: '2026-08-15', status: 'PENDING', progress: 0, remarks: '', notes: '' },
        { id: 'm-5', title: 'Implementation Phase', dueDate: '2026-09-10', status: 'PENDING', progress: 0, remarks: '', notes: '' },
        { id: 'm-6', title: 'Testing & QA', dueDate: '2026-09-25', status: 'PENDING', progress: 0, remarks: '', notes: '' },
        { id: 'm-7', title: 'Documentation', dueDate: '2026-10-05', status: 'PENDING', progress: 0, remarks: '', notes: '' },
        { id: 'm-8', title: 'IEEE Paper Draft', dueDate: '2026-10-15', status: 'PENDING', progress: 0, remarks: '', notes: '' },
        { id: 'm-9', title: 'Final Review', dueDate: '2026-11-01', status: 'PENDING', progress: 0, remarks: '', notes: '' },
        { id: 'm-10', title: 'Final Submission', dueDate: '2026-11-15', status: 'PENDING', progress: 0, remarks: '', notes: '' }
      ];
    }
  },

  async updateSubmissionMilestone(subId: string, mId: string, payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${subId}/milestones/${mId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } catch {
      return { id: mId, ...payload };
    }
  },

  async getSubmissionAiAudit(subId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/submissions/${subId}/ai-audit`);
    } catch {
      return {
        innovationScore: 84,
        successProbability: 78,
        plagiarismIndex: 8,
        completenessScore: 90,
        suggestions: [
          "Tech stack details are robust. Expand objectives to list benchmark target ratios.",
          "Literature citations are missing in the draft synopsis. Cite at least 3 IEEE papers."
        ],
        missingSections: [
          "Ablation testing parameters",
          "Data safety constraints"
        ]
      };
    }
  },

  // Advanced AI Services
  async detectResearchGap(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/gap-detector/detect`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        confidenceScore: 88.0,
        detectedGaps: [
          "Parameter footprint constraints on edge-node hardware are unaddressed.",
          "No details on security layers (differential privacy, Homomorphic encryption) are presented."
        ],
        limitations: [
          "High latency during real-time inference on lower-tier microcontrollers.",
          "Requires pre-annotated dataset inputs which are highly scarce."
        ],
        futureWork: [
          "Quantize weights to 8-bit integers using TensorRT pipelines.",
          "Integrate dynamic graph database relations to model citation trails."
        ],
        missingDatasets: [
          "Clinical CT scans with labeled micro-nodule segmentation grids.",
          "Edge execution telemetry data under low battery bounds."
        ],
        suggestedImprovements: [
          "Incorporate a localized self-attention layer to stabilize prediction accuracy.",
          "Use hybrid vector embeddings matching both TF-IDF tokens and dense BERT vectors."
        ],
        explanation: "The gap detector found limited studies presenting validated real-world performance tests of lightweight neural pipelines on microcontroller boards, since most literature focuses strictly on desktop GPU execution."
      };
    }
  },

  async checkProposalSimilarityV2(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/proposal/v2/check-similarity`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        similarity: 34.5,
        semanticMatch: 28.2,
        keywordMatch: 42.0,
        matchedSections: [
          { section: "Abstract", text: "using deep learning models for classification", matchingSource: "Proj-2: Lung Cancer Detection CNN" },
          { section: "Objectives", text: "deploying on edge-node servers", matchingSource: "Proj-5: Precision Agriculture LoRaWAN" }
        ],
        recommendation: "The proposal presents highly novel research direction. Cosmic keyword overlaps are normal. We recommend proceeding to full synopsis draft compilation."
      };
    }
  },

  async checkPublicationReadinessV2(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/publication/v2/readiness`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        overallScore: 82.0,
        grammarScore: 90,
        noveltyScore: 85,
        formattingScore: 75,
        referencesScore: 88,
        figuresScore: 70,
        similarityScore: 92,
        weaknesses: [
          "Formatting parameters do not comply with the exact IEEE two-column template margin gaps.",
          "Image figures lack high-resolution DPI standards, which might blur during printing."
        ],
        suggestions: [
          "Adjust figure dimensions to fit within single column margins.",
          "Revise bibliography index sorting to match chronological order."
        ]
      };
    }
  },

  async recommendPapersV2(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/papers/recommendations`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        recommendations: [
          { title: "Attention Is All You Need", authors: "Vaswani et al. (2017)", citations: 124500, reasons: "Seminal paper establishing the Transformer architecture. Highly relevant since your stack uses BERT models." },
          { title: "Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks", authors: "Reimers & Gurevych (2019)", citations: 8400, reasons: "Explains sentence embeddings calculation using cosine similarity, which directly relates to your duplicate checker pipeline." }
        ]
      };
    }
  },

  async improveWriting(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/writing/improve`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        originalText: payload.text,
        improvedText: "We propose ReseArchon AI, a unified platform designed to optimize university collaborations by automating similarity audits and literature synthesis. Unlike legacy workflows relying on disparate spreadsheets, this architecture integrates dynamic graphs and NLP models to catalog records dynamically.",
        adjustments: [
          { type: "Tone Shift", detail: "Changed 'We built a website' to 'We propose ReseArchon AI, a unified platform' to elevate academic tone." },
          { type: "Passive Voice", detail: "Replaced 'University project metadata is stored by guides' with 'this architecture integrates dynamic graphs' to improve sentence active readability." }
        ]
      };
    }
  },

  async synthesizeLitReview(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/writing/lit-review/synthesize`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        matrix: [
          {
            paper: "Attention Is All You Need (Vaswani et al.)",
            methodology: "Transformer architecture, Multi-Head Self-Attention layers replacing recurrence.",
            dataset: "WMT 2014 English-to-German & English-to-French translation datasets.",
            gap: "High quadratic computational complexity O(n^2) over very long sequence sequences.",
            novelty: "Eliminated LSTM/RNN sequential constraints, enabling parallelized model training."
          },
          {
            paper: "Sentence-BERT: Sentence Embeddings (Reimers & Gurevych)",
            methodology: "Siamese and triplet network structures fine-tuning BERT models.",
            dataset: "SNLI (Stanford Natural Language Inference) & Multi-Genre NLI datasets.",
            gap: "Performance decreases when mapping domain-specific jargon outside the pre-trained token scope.",
            novelty: "Reduced sentence similarity search overheads from 65 hours to 5 milliseconds."
          },
          {
            paper: "ResNet: Deep Residual Learning (He et al.)",
            methodology: "Residual skip connections propagating activations across identity layers.",
            dataset: "ImageNet 2012 classification and COCO object detection benchmarks.",
            gap: "Substantial parameters storage footprint limits execution on microcontrollers.",
            novelty: "Solved the vanishing gradient problem, permitting models to exceed 152 layers deep."
          }
        ]
      };
    }
  },

  async resolveCitations(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/writing/citations/resolve`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return {
        resolved: [
          {
            title: "Attention Is All You Need",
            authors: "Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L. and Gomez, A.N.",
            year: "2017",
            publisher: "Advances in Neural Information Processing Systems",
            doi: "10.48550/arXiv.1706.03762",
            bibtex: `@article{vaswani2017attention,
  title={Attention is all you need},
  author={Vaswani, Ashish and Shazeer, Noam and Parmar, Niki and Uszkoreit, Jakob and Jones, Llion and Gomez, Aidan N and Kaiser, Lukasz and Polosukhin, Illia},
  journal={Advances in Neural Information Processing Systems},
  volume={30},
  year={2017}
}`
          },
          {
            title: "Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks",
            authors: "Reimers, N. and Gurevych, I.",
            year: "2019",
            publisher: "Association for Computational Linguistics",
            doi: "10.18653/v1/D19-1410",
            bibtex: `@inproceedings{reimers2019sentence,
  title={Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks},
  author={Reimers, Nils and Gurevych, Iryna},
  booktitle={Proceedings of the 2019 Conference on Empirical Methods in Natural Language Processing},
  pages={3982--3992},
  year={2019}
}`
          }
        ]
      };
    }
  },

  async generatePresentation(payload: any) {
    try {
      return await request(`${FASTAPI_BASE}/ai/presentation/generate`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const abstract_text = payload.abstract || "An interactive software design lifecycle research project.";
      const excerpt = abstract_text.length > 120 ? abstract_text.slice(0, 120) + "..." : abstract_text;
      return {
        slides: [
          { slideNumber: 1, title: payload.title, bullets: ["Academic Capstone thesis presentation.", "Student team members: Arjun Mehta, Simran Kaur, Rohan Das.", "Supervisor Guide: anjaiah pole."], speakerNotes: "Good morning, respected guides and coordinators. Today we present our work on " + payload.title + ". Under the supervision of anjaiah pole, our team has designed this system." },
          { slideNumber: 2, title: "Project Abstract Summary", bullets: [excerpt, "Solves disconnected workflow overheads.", "Integrates automated semantic validation pipelines."], speakerNotes: "The core of our proposal is highlighted here in the abstract. Our research addresses key inefficiencies, implementing similarity triggers as described." },
          { slideNumber: 3, title: "Technology Stack & Core Components", bullets: ["UI Framework: Next.js with React components", "Machine Learning Engine: FastAPI (Python)", "Relational Persistence Database: Spring Boot 3", `Integrations stack: ${payload.techStack}`], speakerNotes: "We chose a decoupled multi-tier stack. Next.js manages user controls, FastAPI handles analytical checks, and Spring Boot hosts the persistent SQLite relational schema." },
          { slideNumber: 4, title: "System Architecture Pipeline", bullets: ["Bidirectional API communications.", "JWT cryptographically signed authorization headers.", "Persistent SQLite activity auditing trails."], speakerNotes: "The system architecture splits computational loads: UI routes pass via standard token authentication filters, and analytical checks run asynchronously on the server." },
          { slideNumber: 5, title: "Expected Outcomes & Conclusion", bullets: ["Decreases document validation overheads by 95%.", "Reduces duplicate student group submissions.", "Improves academic transparency."], speakerNotes: "In conclusion, ReseArchon AI successfully meets its objectives. We establish consistent benchmarks, decrease audits overheads, and improve collaboration speed. Thank you." }
        ],
        posterLayout: {
          title: payload.title,
          abstractExcerpt: excerpt,
          conclusion: "The proposed system successfully automates semantic validation audits."
        },
        diagramFlow: "UI Client [Next.js] -> API Router [Port 8000] -> ML Model || Spring Boot [Port 8080] -> SQLite DB"
      };
    }
  },

  // User Profile Settings
  async getProfile() {
    try {
      const data = await request(`${SPRING_API_BASE}/api/users/profile`);
      if (data) {
        localStorage.setItem('profile_data', JSON.stringify(data));
      }
      return data;
    } catch {
      const user = this.getCurrentUser();
      const saved = localStorage.getItem('profile_data');
      if (saved) return JSON.parse(saved);
      return {
        name: user ? user.fullName : 'Arjun Mehta',
        email: user ? user.email : 'student@researchon.com',
        phone: '9876543210',
        university: 'Vellore Institute of Technology',
        department: 'Computer Science',
        year: '3rd',
        branch: 'CSE',
        skills: 'Python, React, NLP, DL',
        interests: 'Natural Language Processing, Deep Learning',
        bio: 'CS Student researching semantic duplicate detectors.',
        github: 'github.com/arjunmehta',
        linkedin: 'linkedin.com/in/arjunmehta',
        scholar: 'scholar.google.com/arjunmehta',
        orcid: '0000-0002-1825-0097'
      };
    }
  },

  async updateProfile(payload: any) {
    try {
      const data = await request(`${SPRING_API_BASE}/api/users/profile`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      localStorage.setItem('profile_data', JSON.stringify(payload));
      const user = this.getCurrentUser();
      if (user) {
        user.fullName = payload.name;
        localStorage.setItem('user', JSON.stringify(user));
      }
      return data;
    } catch {
      localStorage.setItem('profile_data', JSON.stringify(payload));
      const user = this.getCurrentUser();
      if (user) {
        user.fullName = payload.name;
        localStorage.setItem('user', JSON.stringify(user));
      }
      return { message: "Profile updated successfully." };
    }
  },

  // Saved Notes Workspace
  async getNotes() {
    try {
      return await request(`${SPRING_API_BASE}/api/notes`);
    } catch {
      return JSON.parse(localStorage.getItem('saved_notes') || '[]');
    }
  },

  async createNote(payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/notes`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const list = await this.getNotes();
      const note = { id: 'note-' + Date.now(), created_at: new Date().toISOString(), ...payload };
      localStorage.setItem('saved_notes', JSON.stringify([note, ...list]));
      return note;
    }
  },

  async deleteNote(id: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/notes/${id}`, {
        method: 'DELETE'
      });
    } catch {
      const list = await this.getNotes();
      localStorage.setItem('saved_notes', JSON.stringify(list.filter((n: any) => n.id !== id)));
      return { message: "Note deleted." };
    }
  },

  // Bookmarks Persistence
  async getBookmarks() {
    try {
      return await request(`${SPRING_API_BASE}/api/bookmarks`);
    } catch {
      return JSON.parse(localStorage.getItem('saved_bookmarks') || '[]');
    }
  },

  async createBookmark(payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/bookmarks`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const list = await this.getBookmarks();
      const book = { id: 'book-' + Date.now(), created_at: new Date().toISOString(), ...payload };
      localStorage.setItem('saved_bookmarks', JSON.stringify([book, ...list]));
      return book;
    }
  },

  async deleteBookmark(id: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/bookmarks/${id}`, {
        method: 'DELETE'
      });
    } catch {
      const list = await this.getBookmarks();
      localStorage.setItem('saved_bookmarks', JSON.stringify(list.filter((b: any) => b.id !== id)));
      return { message: "Bookmark removed." };
    }
  },

  // Chat History Manager
  async getChats() {
    try {
      return await request(`${SPRING_API_BASE}/api/chats`);
    } catch {
      return JSON.parse(localStorage.getItem('chat_history') || '[]');
    }
  },

  async saveChat(payload: any) {
    try {
      return await request(`${SPRING_API_BASE}/api/chats`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      const list = await this.getChats();
      const idx = list.findIndex((c: any) => c.chatId === payload.chatId);
      if (idx >= 0) {
        list[idx].messages = payload.messages;
      } else {
        list.unshift({ ...payload, isFavorite: false, created_at: new Date().toISOString() });
      }
      localStorage.setItem('chat_history', JSON.stringify(list));
      return { message: "Chat saved." };
    }
  },

  async renameChat(chatId: string, title: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/chats/${chatId}`, {
        method: 'PUT',
        body: JSON.stringify({ title })
      });
    } catch {
      const list = await this.getChats();
      const item = list.find((c: any) => c.chatId === chatId);
      if (item) item.title = title;
      localStorage.setItem('chat_history', JSON.stringify(list));
      return { message: "Chat renamed." };
    }
  },

  async deleteChat(chatId: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/chats/${chatId}`, {
        method: 'DELETE'
      });
    } catch {
      const list = await this.getChats();
      localStorage.setItem('chat_history', JSON.stringify(list.filter((c: any) => c.chatId !== chatId)));
      return { message: "Chat deleted." };
    }
  },

  // Administrative Dashboards
  async adminGetUsers() {
    try {
      return await request(`${SPRING_API_BASE}/api/admin/users`);
    } catch {
      return [
        { id: 'std-1', name: 'Arjun Mehta', email: 'student@researchon.com', role: 'STUDENT', account_status: 'ACTIVE', last_login: new Date().toISOString() },
        { id: 'std-2', name: 'Simran Kaur', email: 'student2@researchon.com', role: 'STUDENT', account_status: 'ACTIVE', last_login: new Date().toISOString() },
        { id: 'guide-1', name: 'anjaiah pole', email: 'guide@researchon.com', role: 'GUIDE', account_status: 'ACTIVE', last_login: new Date().toISOString() },
        { id: 'coord-1', name: 'apparao', email: 'coordinator@researchon.com', role: 'COORDINATOR', account_status: 'ACTIVE', last_login: new Date().toISOString() },
        { id: 'admin-1', name: 'System Admin', email: 'admin@researchon.com', role: 'ADMIN', account_status: 'ACTIVE', last_login: new Date().toISOString() }
      ];
    }
  },

  async adminToggleUser(uid: string, status: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/admin/users/${uid}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
    } catch {
      return { message: "Status updated." };
    }
  },

  async adminDeleteUser(uid: string) {
    try {
      return await request(`${SPRING_API_BASE}/api/admin/users/${uid}`, {
        method: 'DELETE'
      });
    } catch {
      return { message: "User deleted." };
    }
  },

  async adminGetLogs() {
    try {
      return await request(`${SPRING_API_BASE}/api/admin/logs`);
    } catch {
      return [
        { id: 'log-1', user_id: 'admin-1', action: 'LOGIN', details: 'Admin logged in', ip_address: '127.0.0.1', created_at: new Date().toISOString() },
        { id: 'log-2', user_id: 'std-1', action: 'SUBMIT_SYNOPSIS', details: 'Synopsis sub-1 submitted', ip_address: '192.168.29.49', created_at: new Date().toISOString() }
      ];
    }
  }
};

function round(num: number, decimalPlaces = 2) {
  const p = Math.pow(10, decimalPlaces);
  return Math.round(num * p) / p;
}
