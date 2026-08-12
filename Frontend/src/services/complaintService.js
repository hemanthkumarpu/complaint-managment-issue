import api, { useMock } from './api';
import { 
  getComplaints as getMockComplaints, 
  saveComplaints as saveMockComplaints, 
  generateId as generateMockId 
} from '../utils/mockDb';

const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('cm_user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    return null;
  }
};

const normalizeComplaint = (complaint) => {
  if (!complaint) return null;

  return {
    ...complaint,
    id: complaint.complaintId || complaint.id || complaint._id,
    createdBy: complaint.createdBy && typeof complaint.createdBy === 'object'
      ? complaint.createdBy
      : { name: complaint.createdByName || 'Unknown User', email: complaint.createdByEmail || '' },
    assignedStaff: complaint.assignedTo && typeof complaint.assignedTo === 'object'
      ? complaint.assignedTo
      : null,
    assignedTo: complaint.assignedTo && typeof complaint.assignedTo === 'object'
      ? complaint.assignedTo
      : null,
  };
};

export const getComplaints = async () => {
  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const complaints = getMockComplaints();
    const currentUser = getCurrentUser();

    if (!currentUser) {
      throw new Error('Unauthorized access');
    }

    if (currentUser.role === 'STAFF') {
      return complaints;
    } else {
      return complaints.filter(c => c.userId.toLowerCase() === currentUser.email.toLowerCase());
    }
  }

  const currentUser = getCurrentUser();
  if (!currentUser) {
    throw new Error('Unauthorized access');
  }

  const role = String(currentUser.role || '').toUpperCase();
  let response;

  if (role === 'ADMIN') {
    response = await api.complaints.getAll({});
    return (response.complaints || []).map(normalizeComplaint);
  }

  if (role === 'STAFF') {
    response = await api.complaints.getAll({});
    return (response.complaints || []).map(normalizeComplaint);
  }

  response = await api.complaints.getAll({});
  return (response.complaints || []).map(normalizeComplaint);
};

export const getComplaintById = async (id) => {
  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const complaints = getMockComplaints();
    const complaint = complaints.find(c => c.id === id);
    if (!complaint) {
      throw new Error('Complaint not found');
    }
    return complaint;
  }

  const response = await api.complaints.getById(id);
  return normalizeComplaint(response.complaint || response);
};

export const createComplaint = async (complaintData) => {
  const { title, description, category, location, priority, attachments } = complaintData;
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error('Unauthorized');
  }

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 1000));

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
    return newComplaint;
  }

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('category', category);
  formData.append('location', location);
  formData.append('priority', priority);

  if (attachments) {
    for (let i = 0; i < attachments.length; i++) {
      formData.append('attachments', attachments[i]);
    }
  }

  const response = await api.complaints.create(formData);
  return normalizeComplaint(response.complaint || response);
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
    
    // Add activity log
    complaints[index].logs.push({
      id: `log-${Date.now()}-c`,
      date: new Date().toISOString(),
      action: 'Comment added',
      actor: currentUser.name
    });

    saveMockComplaints(complaints);
    return complaints[index];
  } else {
    const response = await api.post(`/complaints/${complaintId}/comments`, { text });
    return response.data;
  }
};

// Staff Action: Self assign
export const assignComplaint = async (complaintId) => {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'staff') {
    throw new Error('Only staff can assign complaints.');
  }

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 500));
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
    return complaints[index];
  } else {
    const response = await api.put(`/complaints/${complaintId}/assign`);
    return response.data;
  }
};

// Staff Action: Start Progress
export const startProgress = async (complaintId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 500));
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
    return complaints[index];
  } else {
    const response = await api.put(`/complaints/${complaintId}/progress`);
    return response.data;
  }
};

// Staff Action: Resolve Complaint
export const resolveComplaint = async (complaintId, resolutionNote) => {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'staff') {
    throw new Error('Only staff can resolve complaints.');
  }

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 800));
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
    return complaints[index];
  } else {
    const response = await api.put(`/complaints/${complaintId}/resolve`, { resolutionNote });
    return response.data;
  }
};

// User Action: Accept Resolution (Close Complaint)
export const acceptResolution = async (complaintId) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 600));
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
    return complaints[index];
  } else {
    const response = await api.put(`/complaints/${complaintId}/accept`);
    return response.data;
  }
};

// User Action: Reject Resolution (Reopen Complaint)
export const rejectResolution = async (complaintId, rejectReason) => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (useMock) {
    await new Promise((resolve) => setTimeout(resolve, 600));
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

    // Also add a system/automatic comment with the rejection reason
    complaints[index].comments.push({
      id: `comment-${Date.now()}`,
      date: new Date().toISOString(),
      senderName: currentUser.name,
      senderEmail: currentUser.email,
      text: `[SYSTEM: REOPENED COMPLAINT] ${rejectReason}`
    });

    saveMockComplaints(complaints);
    return complaints[index];
  } else {
    const response = await api.put(`/complaints/${complaintId}/reject`, { reason: rejectReason });
    return response.data;
  }
};
