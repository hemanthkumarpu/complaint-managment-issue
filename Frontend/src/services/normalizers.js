const normalizeUserRef = (user) => {
  if (!user || typeof user !== 'object') {
    return { id: null, name: 'Unknown User', email: '', role: 'USER' };
  }

  return {
    ...user,
    id: user.id || user._id,
    _id: user._id || user.id,
    name: user.name || 'Unknown User',
    email: user.email || '',
    role: user.role ? String(user.role).toUpperCase() : 'USER',
  };
};

export const normalizeComment = (comment) => {
  if (!comment) return null;

  const sender = comment.sender
    ? normalizeUserRef(comment.sender)
    : normalizeUserRef(comment.user);

  const date = comment.createdAt || comment.date || new Date().toISOString();
  const text = comment.text || comment.message || '';

  return {
    ...comment,
    id: comment.id || comment._id,
    _id: comment._id || comment.id,
    text,
    message: text,
    sender,
    senderName: sender.name,
    senderEmail: sender.email,
    date,
    createdAt: date,
  };
};

export const normalizeNotification = (notif) => {
  if (!notif) return null;

  const text = notif.message || notif.text || 'Notification';
  const read = typeof notif.isRead === 'boolean' ? notif.isRead : typeof notif.read === 'boolean' ? notif.read : false;

  return {
    ...notif,
    id: notif.id || notif._id,
    _id: notif._id || notif.id,
    text,
    message: text,
    read,
    isRead: read,
    createdAt: notif.createdAt || new Date().toISOString(),
  };
};

export const normalizeComplaint = (complaint) => {
  if (!complaint) return null;

  const createdBy = normalizeUserRef(complaint.createdBy);
  const assignedStaff =
    complaint.assignedStaff ||
    (complaint.assignedTo && typeof complaint.assignedTo === 'object'
      ? normalizeUserRef(complaint.assignedTo)
      : null);

  const comments = Array.isArray(complaint.comments)
    ? complaint.comments.map(normalizeComment).filter(Boolean)
    : [];

  const rawLogs = Array.isArray(complaint.logs)
    ? complaint.logs
    : Array.isArray(complaint.activityLog)
    ? complaint.activityLog.map((log) => ({
        id: log.id || log._id || `log-${Date.now()}`,
        date: log.createdAt || log.date || complaint.updatedAt || complaint.createdAt,
        action: log.details || log.action || 'Activity recorded',
        actor: log.performedBy?.name || log.actor || 'System',
      }))
    : [];

  // If no logs, synthesize creation log
  const logs = rawLogs.length > 0 ? rawLogs : [
    {
      id: `log-${complaint._id || complaint.id}-create`,
      date: complaint.createdAt || new Date().toISOString(),
      action: `Complaint Created (${complaint.status || 'PENDING'})`,
      actor: createdBy?.name || 'User',
    }
  ];

  return {
    ...complaint,
    id: complaint.id || complaint.complaintId || complaint._id,
    complaintId: complaint.complaintId || complaint.id || complaint._id,
    _id: complaint._id || complaint.id,
    title: complaint.title || 'Untitled Complaint',
    description: complaint.description || '',
    category: complaint.category || 'General',
    location: complaint.location || 'Not Specified',
    priority: complaint.priority ? String(complaint.priority).toUpperCase() : 'MEDIUM',
    status: complaint.status ? String(complaint.status).toUpperCase() : 'PENDING',
    createdBy,
    assignedStaff,
    assignedTo: assignedStaff,
    comments,
    logs,
    activityLog: logs,
    attachments: Array.isArray(complaint.attachments)
      ? complaint.attachments.map(att => ({
          ...att,
          name: att.originalName || att.filename || att.name || 'Attachment',
          size: typeof att.size === 'number' ? `${(att.size / 1024).toFixed(1)} KB` : (att.size || 'N/A'),
          url: att.path ? (att.path.startsWith('http') ? att.path : `http://localhost:5000${att.path}`) : (att.url || '#')
        }))
      : [],
    resolutionNote: complaint.resolutionNote || '',
    resolutionDetails:
      complaint.resolutionDetails ||
      (complaint.resolutionNote
        ? {
            note: complaint.resolutionNote,
            resolvedAt: complaint.updatedAt || complaint.createdAt,
          }
        : null),
    createdAt: complaint.createdAt || new Date().toISOString(),
    updatedAt: complaint.updatedAt || complaint.createdAt || new Date().toISOString(),
  };
};

export const normalizeCategory = (category) => {
  if (!category) return null;

  const isActive =
    category.status === 'ACTIVE' ||
    category.isActive === true ||
    (category.status !== 'INACTIVE' && category.isActive !== false);

  return {
    ...category,
    id: category.id || category._id,
    _id: category._id || category.id,
    name: category.name || '',
    description: category.description || '',
    status: category.status || (isActive ? 'ACTIVE' : 'INACTIVE'),
    isActive,
  };
};

export const normalizeUserRecord = (user) => {
  if (!user) return null;

  const isActive =
    user.status === 'ACTIVE' ||
    user.isActive === true ||
    (user.status !== 'INACTIVE' && user.isActive !== false);

  return {
    ...user,
    id: user.id || user._id,
    _id: user._id || user.id,
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    department: user.department || '',
    role: user.role ? String(user.role).toUpperCase() : 'USER',
    status: user.status || (isActive ? 'ACTIVE' : 'INACTIVE'),
    isActive,
  };
};

export const extractComplaint = (data) =>
  normalizeComplaint(data?.complaint || data);

export const applyComplaintQuery = (complaints, params = {}) => {
  let filtered = [...complaints];

  if (params.category) {
    filtered = filtered.filter(
      (c) => c.category?.toLowerCase() === params.category.toLowerCase()
    );
  }
  if (params.priority) {
    filtered = filtered.filter((c) => c.priority === params.priority);
  }
  if (params.status) {
    filtered = filtered.filter((c) => c.status === params.status);
  }
  if (params.staffId) {
    filtered = filtered.filter(
      (c) => c.assignedStaff && String(c.assignedStaff.id || c.assignedStaff._id) === String(params.staffId)
    );
  }
  if (params.search) {
    const searchLower = params.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        String(c.id || '').toLowerCase().includes(searchLower) ||
        String(c.complaintId || '').toLowerCase().includes(searchLower) ||
        c.title?.toLowerCase().includes(searchLower) ||
        c.description?.toLowerCase().includes(searchLower) ||
        c.createdBy?.name?.toLowerCase().includes(searchLower)
    );
  }

  if (params.sortBy) {
    const sortField = params.sortBy;
    const order = params.sortOrder === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      let valA = typeof sortField === 'function' ? sortField(a) : a[sortField];
      let valB = typeof sortField === 'function' ? sortField(b) : b[sortField];

      if (sortField === 'createdAt' || sortField === 'updatedAt') {
        return (new Date(valA) - new Date(valB)) * order;
      }

      if (typeof valA === 'string') {
        return valA.localeCompare(valB || '') * order;
      }

      return ((valA || '') > (valB || '') ? 1 : -1) * order;
    });
  } else {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const page = parseInt(params.page, 10) || 1;
  const limit = parseInt(params.limit, 10) || 10;
  const totalComplaints = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalComplaints / limit));
  const startIndex = (page - 1) * limit;

  return {
    complaints: filtered.slice(startIndex, startIndex + limit),
    totalPages,
    totalComplaints,
    currentPage: page,
  };
};
