import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (studentId: string, password: string) => {
    const response = await api.post('/auth/login', { studentId, password });
    return response.data;
  },

  logout: async () => {
    await api.post('/auth/logout');
  },

  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

// Users API
export const usersApi = {
  list: async (role?: string) => {
    const response = await api.get('/users', { params: { role } });
    return response.data;
  },

  get: async (id: string) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  create: async (data: {
    studentId: string;
    displayName?: string;
    password: string;
    role: string;
    awsUsername?: string;
  }) => {
    const response = await api.post('/users', data);
    return response.data;
  },

  update: async (
    id: string,
    data: {
      displayName?: string;
      awsUsername?: string;
      role?: string;
    }
  ) => {
    const response = await api.patch(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  },

  bulkCreate: async (users: { studentId: string; password: string; role: string }[]) => {
    const response = await api.post('/users/bulk', { users });
    return response.data;
  },
};

// Content API
export const contentApi = {
  getWeeks: async () => {
    const response = await api.get('/content/weeks');
    return response.data;
  },

  getWeek: async (number: number) => {
    const response = await api.get(`/content/weeks/${number}`);
    return response.data;
  },

  createWeek: async (data: {
    number: number;
    title: string;
    description?: string;
    learningGoals?: string[];
    startDate?: string;
    dueDate?: string;
  }) => {
    const response = await api.post('/content/weeks', data);
    return response.data;
  },

  updateWeek: async (number: number, data: Partial<{
    title: string;
    description: string;
    learningGoals: string[];
    startDate: string;
    dueDate: string;
    status: string;
  }>) => {
    const response = await api.patch(`/content/weeks/${number}`, data);
    return response.data;
  },

  deleteWeek: async (number: number) => {
    await api.delete(`/content/weeks/${number}`);
  },

  addMaterial: async (weekNumber: number, data: {
    type: string;
    title: string;
    url?: string;
    content?: string;
    description?: string;
  }) => {
    const response = await api.post(`/content/weeks/${weekNumber}/materials`, data);
    return response.data;
  },

  createMaterial: async (weekNumber: number, data: {
    type: string;
    title: string;
    url?: string;
    content?: string;
    description?: string;
  }) => {
    const response = await api.post(`/content/weeks/${weekNumber}/materials`, data);
    return response.data;
  },

  updateMaterial: async (materialId: string, data: Partial<{
    title: string;
    url: string;
    description: string;
    status: string;
    order: number;
  }>) => {
    const response = await api.patch(`/content/materials/${materialId}`, data);
    return response.data;
  },

  deleteMaterial: async (materialId: string) => {
    await api.delete(`/content/materials/${materialId}`);
  },
};

// Labs API
export const labsApi = {
  list: async () => {
    const response = await api.get('/labs');
    return response.data;
  },

  get: async (number: number) => {
    const response = await api.get(`/labs/${number}`);
    return response.data;
  },

  create: async (data: {
    number: number;
    title: string;
    description?: string;
    weekId?: string;
    points: number;
    objectives?: string[];
    dueDate?: string;
  }) => {
    const response = await api.post('/labs', data);
    return response.data;
  },

  update: async (number: number, data: Partial<{
    title: string;
    description: string;
    points: number;
    objectives: string[];
    dueDate: string;
    status: string;
  }>) => {
    const response = await api.patch(`/labs/${number}`, data);
    return response.data;
  },

  delete: async (number: number) => {
    await api.delete(`/labs/${number}`);
  },

  downloadStarterCode: async (number: number) => {
    const response = await api.get(`/labs/${number}/starter-code`, {
      responseType: 'blob',
    });
    return response.data;
  },

  runSelfCheck: async (number: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/labs/${number}/self-check`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  submit: async (number: number, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const response = await api.post(`/labs/${number}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getSubmissions: async (labNumber?: number, studentId?: string) => {
    const response = await api.get('/labs/submissions', {
      params: { labNumber, studentId },
    });
    return response.data;
  },

  gradeSubmission: async (submissionId: string, data: {
    grade: number;
    feedback?: string;
  }) => {
    const response = await api.post(`/labs/submissions/${submissionId}/grade`, data);
    return response.data;
  },

  triggerBatchGrading: async (labNumber: number) => {
    const response = await api.post(`/labs/${labNumber}/batch-grade`);
    return response.data;
  },
};

// AWS Status API
export const awsApi = {
  getMyStatus: async () => {
    const response = await api.get('/aws/status/me');
    return response.data;
  },

  getStudentStatus: async (studentId: string) => {
    const response = await api.get(`/aws/status/${studentId}`);
    return response.data;
  },

  getAllStatus: async () => {
    const response = await api.get('/aws/status');
    return response.data;
  },

  refreshStatus: async (studentId?: string) => {
    const response = await api.post('/aws/status/refresh', { studentId });
    return response.data;
  },

  getBudgets: async () => {
    const response = await api.get('/aws/budgets');
    return response.data;
  },
};

// Grades API
export const gradesApi = {
  getMyGrades: async () => {
    const response = await api.get('/grades/me');
    return response.data;
  },

  getStudentGrades: async (studentId: string) => {
    const response = await api.get(`/grades/${studentId}`);
    return response.data;
  },

  getAllGrades: async () => {
    const response = await api.get('/grades');
    return response.data;
  },

  exportGrades: async (format: 'csv' | 'json' = 'csv') => {
    const response = await api.get('/grades/export', {
      params: { format },
      responseType: format === 'csv' ? 'blob' : 'json',
    });
    return response.data;
  },
};

// Leaderboard API
export const leaderboardApi = {
  get: async (category?: string) => {
    const response = await api.get('/leaderboard', { params: { category } });
    return response.data;
  },

  updateVisibility: async (visible: boolean) => {
    const response = await api.post('/leaderboard/visibility', { visible });
    return response.data;
  },

  getSettings: async () => {
    const response = await api.get('/leaderboard/settings');
    return response.data;
  },

  updateSettings: async (settings: {
    enabled?: boolean;
    categories?: { name: string; weight: number }[];
    visibility?: string;
  }) => {
    const response = await api.patch('/leaderboard/settings', settings);
    return response.data;
  },
};

// Course Settings API
export const settingsApi = {
  get: async () => {
    const response = await api.get('/settings');
    return response.data;
  },

  update: async (settings: Record<string, unknown>) => {
    const response = await api.patch('/settings', settings);
    return response.data;
  },

  getFeatures: async () => {
    const response = await api.get('/settings/features');
    return response.data;
  },

  updateFeatures: async (features: Record<string, unknown>) => {
    const response = await api.patch('/settings/features', features);
    return response.data;
  },
};

export default api;
