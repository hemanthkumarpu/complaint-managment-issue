import axios from 'axios';
import { mockAPI } from './mockData';

// If VITE_USE_MOCK_API is explicitly set to 'false', we call real backend.
// Otherwise, defaults to mock API mode for direct client-side demonstration.
const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== 'false';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to automatically add JWT Token from localStorage
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cm_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const api = {
  auth: {
    login: async (email, password) => {
      if (USE_MOCK) {
        // Add fake delay to simulate network call
        await new Promise(resolve => setTimeout(resolve, 800));
        return mockAPI.login(email, password);
      }
      const res = await axiosInstance.post('/auth/login', { email, password });
      return res.data;
    },
    getCurrentUser: async () => {
      if (USE_MOCK) {
        const user = JSON.parse(localStorage.getItem('cm_user'));
        if (!user) throw new Error('Not authenticated');
        return user;
      }
      const res = await axiosInstance.get('/auth/me');
      return res.data;
    }
  },

  users: {
    getAll: async (filters = {}) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockAPI.getUsers(filters);
      }
      const res = await axiosInstance.get('/users', { params: filters });
      return res.data;
    },
    updateStatus: async (id, status) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockAPI.updateUserStatus(id, status);
      }
      const res = await axiosInstance.put(`/users/${id}/status`, { status });
      return res.data;
    },
    getStaff: async () => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 200));
        return mockAPI.getStaffMembers();
      }
      const res = await axiosInstance.get('/users/staff');
      return res.data;
    }
  },

  categories: {
    getAll: async (includeInactive = true) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 250));
        return mockAPI.getCategories(includeInactive);
      }
      const res = await axiosInstance.get('/categories', { params: { includeInactive } });
      return res.data;
    },
    create: async (name, description) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.createCategory(name, description);
      }
      const res = await axiosInstance.post('/categories', { name, description });
      return res.data;
    },
    update: async (id, name, description) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.updateCategory(id, name, description);
      }
      const res = await axiosInstance.put(`/categories/${id}`, { name, description });
      return res.data;
    },
    updateStatus: async (id, status) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockAPI.updateCategoryStatus(id, status);
      }
      const res = await axiosInstance.put(`/categories/${id}/status`, { status });
      return res.data;
    }
  },

  complaints: {
    getAll: async (params = {}) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.getComplaints(params);
      }
      const res = await axiosInstance.get('/complaints', { params });
      return res.data;
    },
    getById: async (id) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 350));
        return mockAPI.getComplaintById(id);
      }
      const res = await axiosInstance.get(`/complaints/${id}`);
      return res.data;
    },
    assign: async (complaintId, staffId, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockAPI.assignStaff(complaintId, staffId, actor);
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/assign`, { staffId });
      return res.data;
    },
    updatePriority: async (complaintId, priority, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.updatePriority(complaintId, priority, actor);
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/priority`, { priority });
      return res.data;
    },
    updateStatus: async (complaintId, status, actor, notes = '') => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockAPI.updateComplaintStatus(complaintId, status, actor, notes);
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/status`, { status, notes });
      return res.data;
    },
    resolve: async (complaintId, resolutionNote, proofUrl, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 550));
        return mockAPI.resolveComplaint(complaintId, resolutionNote, proofUrl, actor);
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/resolve`, { resolutionNote, proofUrl });
      return res.data;
    },
    addComment: async (complaintId, commentText, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.addComment(complaintId, commentText, actor);
      }
      const res = await axiosInstance.post(`/complaints/${complaintId}/comments`, { text: commentText });
      return res.data;
    },
    getAdminStats: async () => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.getAdminStats();
      }
      const res = await axiosInstance.get('/complaints/admin-stats');
      return res.data;
    },
    getStaffStats: async (staffId) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockAPI.getStaffStats(staffId);
      }
      const res = await axiosInstance.get(`/complaints/staff-stats/${staffId}`);
      return res.data;
    }
  },

  notifications: {
    getAll: async (user) => {
      if (USE_MOCK) {
        return mockAPI.getNotifications(user);
      }
      const res = await axiosInstance.get('/notifications');
      return res.data;
    },
    markRead: async (id) => {
      if (USE_MOCK) {
        return mockAPI.markNotificationRead(id);
      }
      const res = await axiosInstance.put(`/notifications/${id}/read`);
      return res.data;
    }
  }
};
