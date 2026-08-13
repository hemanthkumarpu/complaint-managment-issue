const normalizeUserRef = (user) => {
  if (!user || typeof user !== 'object') {
    return { id: null, name: 'Unknown User', email: '', role: 'USER' };
  }

  return {
    ...user,
    id: user.id || user._id,
    name: user.name || 'Unknown User',
    email: user.email || '',
    role: user.role || 'USER',
  };
};

export const normalizeComment = (comment) => {
  if (!comment) return null;

  const sender = comment.sender
    ? normalizeUserRef(comment.sender)
    : normalizeUserRef(comment.user);

  return {
    ...comment,
    id: comment.id || comment._id,
    text: comment.text || comment.message || '',
    sender,
  };
};

export const normalizeComplaint = (complaint) => {
  if (!complaint) return null;

  const assignedStaff =
    complaint.assignedStaff ||
    (complaint.assignedTo && typeof complaint.assignedTo === 'object'
      ? normalizeUserRef(complaint.assignedTo)
      : null);

  return {
    ...complaint,
    id: complaint.id || complaint.complaintId || complaint._id,
    createdBy: normalizeUserRef(complaint.createdBy),
    assignedStaff,
    assignedTo: assignedStaff,
    comments: Array.isArray(complaint.comments)
      ? complaint.comments.map(normalizeComment).filter(Boolean)
      : [],
    activityLog: Array.isArray(complaint.activityLog) ? complaint.activityLog : [],
    resolutionDetails:
      complaint.resolutionDetails ||
      (complaint.resolutionNote
        ? {
            note: complaint.resolutionNote,
            resolvedAt: complaint.updatedAt,
          }
        : null),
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
      (c) => c.assignedStaff && String(c.assignedStaff.id) === String(params.staffId)
    );
  }
  if (params.search) {
    const searchLower = params.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        String(c.id || '').toLowerCase().includes(searchLower) ||
        c.title?.toLowerCase().includes(searchLower) ||
        c.description?.toLowerCase().includes(searchLower) ||
        c.createdBy?.name?.toLowerCase().includes(searchLower)
    );
  }

  if (params.sortBy) {
    const sortField = params.sortBy;
    const order = params.sortOrder === 'desc' ? -1 : 1;
    filtered.sort((a, b) => {
      let valA = typeof sortField === 'function' ? sortField(a) : a[sortField];
      let valB = typeof sortField === 'function' ? sortField(b) : b[sortField];

      if (sortField === 'createdAt') {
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
