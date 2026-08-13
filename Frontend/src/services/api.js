import axios from 'axios';
import { mockAPI } from './mockData';
import {
  applyComplaintQuery,
  normalizeCategory,
  normalizeComplaint,
  normalizeComment,
  normalizeNotification,
  normalizeUserRecord,
} from './normalizers';

// Prefer the real backend by default unless the app is explicitly configured for mock mode.
const USE_MOCK = import.meta.env.VITE_USE_MOCK_API === 'true';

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
    const token = localStorage.getItem('cm_token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const fetchComplaintDetails = async (id) => {
  const [complaintRes, commentsRes] = await Promise.all([
    axiosInstance.get(`/complaints/${id}`),
    axiosInstance.get(`/complaints/${id}/comments`).catch(() => ({ data: { comments: [] } })),
  ]);

  const complaint = normalizeComplaint(complaintRes.data.complaint || complaintRes.data);
  complaint.comments = (commentsRes.data.comments || [])
    .map(normalizeComment)
    .filter(Boolean);
  return complaint;
};

export const api = {
  auth: {
    register: async ({ name, email, password, role, phone, department }) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 600));
        return mockAPI.register ? mockAPI.register({ name, email, password, role }) : { user: { name, email, role }, token: 'mock-token' };
      }
      const res = await axiosInstance.post('/auth/register', { name, email, password, role, phone, department });
      return res.data;
    },
    login: async (email, password) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 600));
        return mockAPI.login(email, password);
      }
      const res = await axiosInstance.post('/auth/login', { email, password });
      return res.data;
    },
    getCurrentUser: async () => {
      if (USE_MOCK) {
        const user = JSON.parse(localStorage.getItem('cm_user') || localStorage.getItem('user'));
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
      const users = Array.isArray(res.data) ? res.data : res.data.users || [];
      return users.map(normalizeUserRecord).filter(Boolean);
    },
    updateStatus: async (id, status) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockAPI.updateUserStatus(id, status);
      }
      const isActive = typeof status === 'boolean' ? status : status === 'ACTIVE' || status === true;
      const res = await axiosInstance.put(`/users/${id}/status`, { isActive, status });
      return res.data;
    },
    getStaff: async () => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 200));
        return mockAPI.getStaffMembers();
      }
      const res = await axiosInstance.get('/users/staff');
      const staff = Array.isArray(res.data) ? res.data : res.data.staff || [];
      return staff.map(normalizeUserRecord).filter(Boolean);
    }
  },

  categories: {
    getAll: async (includeInactive = true) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 250));
        return mockAPI.getCategories(includeInactive);
      }
      const res = await axiosInstance.get('/categories', { params: { includeInactive } });
      const data = res.data;
      const categories = Array.isArray(data) ? data : data.categories || [];
      return categories.map(normalizeCategory).filter(Boolean);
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
      const isActive = typeof status === 'boolean' ? status : status === 'ACTIVE' || status === true;
      const res = await axiosInstance.put(`/categories/${id}/status`, { isActive, status });
      return res.data;
    }
  },

  complaints: {
    create: async (formData) => {
      if (USE_MOCK) {
        const data = mockAPI.createComplaint(formData);
        return data;
      }
      const res = await axiosInstance.post('/complaints', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return normalizeComplaint(res.data.complaint || res.data);
    },
    getAll: async (params = {}) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.getComplaints(params);
      }

      const user = JSON.parse(localStorage.getItem('cm_user') || localStorage.getItem('user') || 'null');
      const role = String(user?.role || '').toUpperCase();

      let res;
      if (role === 'ADMIN') {
        res = await axiosInstance.get('/admin/complaints', { params });
      } else if (role === 'STAFF') {
        res = await axiosInstance.get('/staff/complaints', { params });
      } else {
        res = await axiosInstance.get('/complaints/my', { params });
      }

      const complaints = (Array.isArray(res.data?.complaints) ? res.data.complaints : [])
        .map(normalizeComplaint)
        .filter(Boolean);

      return applyComplaintQuery(complaints, params);
    },
    getById: async (id) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 350));
        return mockAPI.getComplaintById(id);
      }
      return fetchComplaintDetails(id);
    },
    assign: async (complaintId, staffId, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockAPI.assignStaff(complaintId, staffId, actor);
      }
      await axiosInstance.put(`/complaints/${complaintId}/assign`, { assignedTo: staffId, staffId });
      return fetchComplaintDetails(complaintId);
    },
    updatePriority: async (complaintId, priority, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.updatePriority(complaintId, priority, actor);
      }
      await axiosInstance.put(`/complaints/${complaintId}/priority`, { priority });
      return fetchComplaintDetails(complaintId);
    },
    updateStatus: async (complaintId, status, actor, notes = '') => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockAPI.updateComplaintStatus(complaintId, status, actor, notes);
      }
      await axiosInstance.put(`/complaints/${complaintId}/status`, { status, notes });
      return fetchComplaintDetails(complaintId);
    },
    startProgress: async (complaintId) => {
      if (USE_MOCK) {
        return mockAPI.updateComplaintStatus(complaintId, 'IN_PROGRESS', null, 'Started Progress');
      }
      await axiosInstance.put(`/complaints/${complaintId}/progress`, { status: 'IN_PROGRESS' });
      return fetchComplaintDetails(complaintId);
    },
    resolve: async (complaintId, resolutionNote, proofUrl, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 550));
        return mockAPI.resolveComplaint(complaintId, resolutionNote, proofUrl, actor);
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/resolve`, { resolutionNote, proofUrl });
      return normalizeComplaint(res.data.complaint || res.data);
    },
    accept: async (complaintId) => {
      if (USE_MOCK) {
        return mockAPI.updateComplaintStatus(complaintId, 'CLOSED', null, 'Accepted resolution');
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/accept`);
      return normalizeComplaint(res.data.complaint || res.data);
    },
    reject: async (complaintId, reason) => {
      if (USE_MOCK) {
        return mockAPI.updateComplaintStatus(complaintId, 'REOPENED', null, reason);
      }
      const res = await axiosInstance.put(`/complaints/${complaintId}/reject`, { reason });
      return normalizeComplaint(res.data.complaint || res.data);
    },
    addComment: async (complaintId, commentText, actor) => {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockAPI.addComment(complaintId, commentText, actor);
      }
      await axiosInstance.post(`/complaints/${complaintId}/comments`, { text: commentText });
      return fetchComplaintDetails(complaintId);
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
        const list = mockAPI.getNotifications(user);
        return (list || []).map(normalizeNotification);
      }
      const res = await axiosInstance.get('/notifications');
      const list = res.data.notifications || res.data || [];
      return list.map(normalizeNotification).filter(Boolean);
    },
    markRead: async (id) => {
      if (USE_MOCK) {
        return mockAPI.markNotificationRead(id);
      }
      const res = await axiosInstance.put(`/notifications/${id}/read`);
      return res.data;
    },
    markAllRead: async () => {
      if (USE_MOCK) {
        return { message: 'All marked read' };
      }
      const res = await axiosInstance.put('/notifications/mark-all/read');
      return res.data;
    }
  }
};

api.get = (url, config) => axiosInstance.get(url, config);
api.post = (url, data, config) => axiosInstance.post(url, data, config);
api.put = (url, data, config) => axiosInstance.put(url, data, config);
api.delete = (url, config) => axiosInstance.delete(url, config);

export const useMock = USE_MOCK;
export default api;
