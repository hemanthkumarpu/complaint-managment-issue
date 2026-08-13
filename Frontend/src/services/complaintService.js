import api, { useMock } from './api';
import { 
  getComplaints as getMockComplaints, 
  saveComplaints as saveMockComplaints, 
  generateId as generateMockId 
} from '../utils/mockDb';
import { normalizeComplaint } from './normalizers';

const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('cm_user') || localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    return null;
  }
};

export const getComplaints = async (params = {}) => {
  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const complaints = getMockComplaints();
    const currentUser = getCurrentUser();

    if (!currentUser) {
      throw new Error('Unauthorized access');
    }

    if (currentUser.role === 'STAFF') {
      return complaints.map(normalizeComplaint);
    } else {
      return complaints.filter(c => c.userId?.toLowerCase() === currentUser.email?.toLowerCase()).map(normalizeComplaint);
    }
  }

  const response = await api.complaints.getAll(params);
  const list = Array.isArray(response) ? response : Array.isArray(response?.complaints) ? response.complaints : [];
  return list.map(normalizeComplaint);
};

export const getComplaintById = async (id) => {
  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const complaints = getMockComplaints();
    const complaint = complaints.find(c => c.id === id);
    if (!complaint) {
      throw new Error('Complaint not found');
    }
    return normalizeComplaint(complaint);
  }

  const complaint = await api.complaints.getById(id);
  return normalizeComplaint(complaint);
};

export const createComplaint = async (complaintData) => {
  const { title, description, category, location, priority, attachments } = complaintData;
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error('Unauthorized');
  }

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const complaints = getMockComplaints();
    const mockAttachments = Array.from(attachments || []).map(file => ({
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`,
      type: file.type,
      url: '#'
    }));

    const newComplaint = {
      id: generateMockId(),
      title,
      description,
      category,
      location,
      priority,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      userId: currentUser.email,
      userName: currentUser.name,
      assignedStaff: null,
      resolutionNote: null,
      logs: [
        {
          id: `log-${Date.now()}-1`,
          date: new Date().toISOString(),
          action: 'Complaint Created',
          actor: currentUser.name
        }
      ],
      comments: [],
      attachments: mockAttachments
    };

    complaints.unshift(newComplaint);
    saveMockComplaints(complaints);
    return normalizeComplaint(newComplaint);
  }

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('category', category);
  formData.append('location', location || 'Not Specified');
  formData.append('priority', priority || 'MEDIUM');

  if (attachments && attachments.length > 0) {
    for (let i = 0; i < attachments.length; i++) {
      formData.append('attachments', attachments[i]);
    }
  }

  const res = await api.complaints.create(formData);
  return normalizeComplaint(res);
};

export const addComment = async (complaintId, text) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const complaints = getMockComplaints();
    const index = complaints.findIndex(c => c.id === complaintId);

    if (index === -1) {
      throw new Error('Complaint not found');
    }

    const newComment = {
      id: `comment-${Date.now()}`,
      date: new Date().toISOString(),
      senderName: currentUser.name,
      senderEmail: currentUser.email,
      text
    };

    complaints[index].comments.push(newComment);
    complaints[index].logs.push({
      id: `log-${Date.now()}-c`,
      date: new Date().toISOString(),
      action: 'Comment added',
      actor: currentUser.name
    });

    saveMockComplaints(complaints);
    return normalizeComplaint(complaints[index]);
  } else {
    const updated = await api.complaints.addComment(complaintId, text, currentUser);
    return normalizeComplaint(updated);
  }
};

// Staff Action: Assign
export const assignComplaint = async (complaintId, staffId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const complaints = getMockComplaints();
    const index = complaints.findIndex(c => c.id === complaintId);

    if (index === -1) throw new Error('Complaint not found');

    complaints[index].status = 'ASSIGNED';
    complaints[index].assignedStaff = {
      name: currentUser.name,
      email: currentUser.email
    };
    
    complaints[index].logs.push({
      id: `log-${Date.now()}-assign`,
      date: new Date().toISOString(),
      action: `Complaint assigned to ${currentUser.name}`,
      actor: 'System'
    });

    saveMockComplaints(complaints);
    return normalizeComplaint(complaints[index]);
  } else {
    const updated = await api.complaints.assign(complaintId, staffId || currentUser.id, currentUser);
    return normalizeComplaint(updated);
  }
};

// Staff Action: Start Progress
export const startProgress = async (complaintId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const complaints = getMockComplaints();
    const index = complaints.findIndex(c => c.id === complaintId);

    if (index === -1) throw new Error('Complaint not found');

    complaints[index].status = 'IN_PROGRESS';
    complaints[index].logs.push({
      id: `log-${Date.now()}-progress`,
      date: new Date().toISOString(),
      action: 'Status updated to In Progress',
      actor: currentUser.name
    });

    saveMockComplaints(complaints);
    return normalizeComplaint(complaints[index]);
  } else {
    const updated = await api.complaints.startProgress(complaintId);
    return normalizeComplaint(updated);
  }
};

// Staff Action: Resolve Complaint
export const resolveComplaint = async (complaintId, resolutionNote, proofUrl) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const complaints = getMockComplaints();
    const index = complaints.findIndex(c => c.id === complaintId);

    if (index === -1) throw new Error('Complaint not found');

    complaints[index].status = 'RESOLVED';
    complaints[index].resolutionNote = resolutionNote;
    
    complaints[index].logs.push({
      id: `log-${Date.now()}-resolve`,
      date: new Date().toISOString(),
      action: 'Complaint Resolved: Work Completed',
      actor: currentUser.name
    });

    saveMockComplaints(complaints);
    return normalizeComplaint(complaints[index]);
  } else {
    await api.complaints.resolve(complaintId, resolutionNote, proofUrl, currentUser);
    const updated = await api.complaints.getById(complaintId);
    return normalizeComplaint(updated);
  }
};

// User Action: Accept Resolution (Close Complaint)
export const acceptResolution = async (complaintId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const complaints = getMockComplaints();
    const index = complaints.findIndex(c => c.id === complaintId);

    if (index === -1) throw new Error('Complaint not found');

    complaints[index].status = 'CLOSED';
    complaints[index].logs.push({
      id: `log-${Date.now()}-close`,
      date: new Date().toISOString(),
      action: 'Resolution accepted. Complaint Closed.',
      actor: currentUser.name
    });

    saveMockComplaints(complaints);
    return normalizeComplaint(complaints[index]);
  } else {
    await api.complaints.accept(complaintId);
    const updated = await api.complaints.getById(complaintId);
    return normalizeComplaint(updated);
  }
};

// User Action: Reject Resolution (Reopen Complaint)
export const rejectResolution = async (complaintId, rejectReason) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const complaints = getMockComplaints();
    const index = complaints.findIndex(c => c.id === complaintId);

    if (index === -1) throw new Error('Complaint not found');

    complaints[index].status = 'REOPENED';
    complaints[index].logs.push({
      id: `log-${Date.now()}-reopen`,
      date: new Date().toISOString(),
      action: `Resolution rejected. Reopened complaint. Reason: ${rejectReason}`,
      actor: currentUser.name
    });

    complaints[index].comments.push({
      id: `comment-${Date.now()}`,
      date: new Date().toISOString(),
      senderName: currentUser.name,
      senderEmail: currentUser.email,
      text: `[SYSTEM: REOPENED COMPLAINT] ${rejectReason}`
    });

    saveMockComplaints(complaints);
    return normalizeComplaint(complaints[index]);
  } else {
    await api.complaints.reject(complaintId, rejectReason);
    const updated = await api.complaints.getById(complaintId);
    return normalizeComplaint(updated);
  }
};
