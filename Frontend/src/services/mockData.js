// In-memory/LocalStorage mock database for testing and standalone demonstration.
// This implements a simulated MERN backend that can be bound to real APIs later.

const MOCK_USERS = [
  { id: 'usr-1', name: 'System Admin', email: 'admin@test.com', role: 'ADMIN', status: 'ACTIVE', phone: '+1 (555) 0199' },
  { id: 'usr-2', name: 'John Staff', email: 'staff@test.com', role: 'STAFF', status: 'ACTIVE', phone: '+1 (555) 0122', department: 'IT Support' },
  { id: 'usr-3', name: 'Sarah Clean', email: 'staff2@test.com', role: 'STAFF', status: 'ACTIVE', phone: '+1 (555) 0155', department: 'Facilities' },
  { id: 'usr-4', name: 'Alex Sec', email: 'staff3@test.com', role: 'STAFF', status: 'INACTIVE', phone: '+1 (555) 0166', department: 'Security' },
  { id: 'usr-5', name: 'Regular User', email: 'user@test.com', role: 'USER', status: 'ACTIVE', phone: '+1 (555) 0177', room: 'Hostel Block A, Rm 302' },
  { id: 'usr-6', name: 'David Smith', email: 'david@test.com', role: 'USER', status: 'ACTIVE', phone: '+1 (555) 0188', room: 'Hostel Block B, Rm 104' },
];

const MOCK_CATEGORIES = [
  { id: 'cat-1', name: 'Electrical', description: 'Power failures, wiring issues, fan/light malfunctions', status: 'ACTIVE' },
  { id: 'cat-2', name: 'IT', description: 'Wi-Fi connection issues, software access, hardware malfunctions', status: 'ACTIVE' },
  { id: 'cat-3', name: 'Cleaning', description: 'Room cleaning, washroom hygiene, waste disposal', status: 'ACTIVE' },
  { id: 'cat-4', name: 'Hostel', description: 'Room allocations, furniture repairs, water supply', status: 'ACTIVE' },
  { id: 'cat-5', name: 'Security', description: 'CCTV checks, key losses, lost & found, patrol requests', status: 'ACTIVE' },
  { id: 'cat-6', name: 'Transport', description: 'Shuttle delays, parking management, transit passes', status: 'ACTIVE' },
  { id: 'cat-7', name: 'Infrastructure', description: 'Wall cracks, water leakage in structure, painting tasks', status: 'ACTIVE' },
  { id: 'cat-8', name: 'Canteen', description: 'Food quality complaints, hygiene, billing issues', status: 'INACTIVE' },
];

const MOCK_COMPLAINTS = [
  {
    id: 'COM-1001',
    title: 'Room Fan Malfunctioning',
    description: 'The ceiling fan in room 302 (Block A) makes grinding noises and runs extremely slow even at speed 5. Please fix or replace it.',
    category: 'Electrical',
    priority: 'MEDIUM',
    status: 'PENDING',
    createdBy: { name: 'Regular User', email: 'user@test.com' },
    assignedStaff: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    comments: [],
    activityLog: [
      {
        id: 'act-1',
        action: 'CREATED',
        details: 'Complaint registered by Regular User',
        performedBy: { name: 'Regular User', email: 'user@test.com', role: 'USER' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
      }
    ],
    resolutionDetails: null
  },
  {
    id: 'COM-1002',
    title: 'Wi-Fi Access Denied on Floor 2',
    description: 'The router on floor 2 seems to be rejecting connection requests. Devices show "Incorrect Password" even though the credentials are correct.',
    category: 'IT',
    priority: 'HIGH',
    status: 'ASSIGNED',
    createdBy: { name: 'David Smith', email: 'david@test.com' },
    assignedStaff: { id: 'usr-2', name: 'John Staff', email: 'staff@test.com' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    comments: [
      {
        id: 'com-1',
        sender: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        text: 'Assigned John to look into the router logs immediately as it affects the entire floor.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
      }
    ],
    activityLog: [
      {
        id: 'act-2',
        action: 'CREATED',
        details: 'Complaint registered by David Smith',
        performedBy: { name: 'David Smith', email: 'david@test.com', role: 'USER' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
      },
      {
        id: 'act-3',
        action: 'ASSIGNED',
        details: 'Assigned to John Staff',
        performedBy: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
      }
    ],
    resolutionDetails: null
  },
  {
    id: 'COM-1003',
    title: 'Severe Water Leakage in Room 104 Bathroom',
    description: 'Water is dripping rapidly from the ceiling in room 104 bathroom. It is flooding the floor. Needs urgent plumbing attention.',
    category: 'Hostel',
    priority: 'CRITICAL',
    status: 'IN_PROGRESS',
    createdBy: { name: 'David Smith', email: 'david@test.com' },
    assignedStaff: { id: 'usr-3', name: 'Sarah Clean', email: 'staff2@test.com' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    comments: [
      {
        id: 'com-2',
        sender: { name: 'Sarah Clean', email: 'staff2@test.com', role: 'STAFF' },
        text: 'Inspected room 104 and located the leak. It is coming from the pipe on the floor above. Turnoff valves have been closed temporarily.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
      }
    ],
    activityLog: [
      {
        id: 'act-4',
        action: 'CREATED',
        details: 'Complaint registered by David Smith',
        performedBy: { name: 'David Smith', email: 'david@test.com', role: 'USER' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
      },
      {
        id: 'act-5',
        action: 'ASSIGNED',
        details: 'Assigned to Sarah Clean',
        performedBy: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
      },
      {
        id: 'act-6',
        action: 'WORK_STARTED',
        details: 'Work marked as In Progress by Sarah Clean',
        performedBy: { name: 'Sarah Clean', email: 'staff2@test.com', role: 'STAFF' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
      }
    ],
    resolutionDetails: null
  },
  {
    id: 'COM-1004',
    title: 'Corridor Lights Out',
    description: 'Three tube lights in Block B 2nd floor corridor are fused and it is completely dark at night.',
    category: 'Electrical',
    priority: 'LOW',
    status: 'RESOLVED',
    createdBy: { name: 'Regular User', email: 'user@test.com' },
    assignedStaff: { id: 'usr-3', name: 'Sarah Clean', email: 'staff2@test.com' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    comments: [],
    activityLog: [
      {
        id: 'act-7',
        action: 'CREATED',
        details: 'Complaint registered by Regular User',
        performedBy: { name: 'Regular User', email: 'user@test.com', role: 'USER' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
      },
      {
        id: 'act-8',
        action: 'ASSIGNED',
        details: 'Assigned to Sarah Clean',
        performedBy: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
      },
      {
        id: 'act-9',
        action: 'WORK_STARTED',
        details: 'Work started by Sarah Clean',
        performedBy: { name: 'Sarah Clean', email: 'staff2@test.com', role: 'STAFF' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString()
      },
      {
        id: 'act-10',
        action: 'RESOLVED',
        details: 'Resolved: Fused bulbs replaced with new LED units.',
        performedBy: { name: 'Sarah Clean', email: 'staff2@test.com', role: 'STAFF' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString()
      }
    ],
    resolutionDetails: {
      note: 'Replaced all three fused fluorescent tube lights with new energy-efficient LED tube lights. Tested and verified active.',
      proofUrl: 'https://images.unsplash.com/photo-1565814636199-ae8133055c1c?q=80&w=400',
      resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString()
    }
  },
  {
    id: 'COM-1005',
    title: 'Broken Desk in Hostel Room 205',
    description: 'The study desk in room 205 has a broken leg and cannot support weight.',
    category: 'Hostel',
    priority: 'MEDIUM',
    status: 'CLOSED',
    createdBy: { name: 'Regular User', email: 'user@test.com' },
    assignedStaff: { id: 'usr-3', name: 'Sarah Clean', email: 'staff2@test.com' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    comments: [],
    activityLog: [
      {
        id: 'act-11',
        action: 'CREATED',
        details: 'Complaint registered by Regular User',
        performedBy: { name: 'Regular User', email: 'user@test.com', role: 'USER' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString()
      },
      {
        id: 'act-12',
        action: 'ASSIGNED',
        details: 'Assigned to Sarah Clean',
        performedBy: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString()
      },
      {
        id: 'act-13',
        action: 'RESOLVED',
        details: 'Resolved: Welded the broken desk leg.',
        performedBy: { name: 'Sarah Clean', email: 'staff2@test.com', role: 'STAFF' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
      },
      {
        id: 'act-14',
        action: 'CLOSED',
        details: 'Closed by System Admin',
        performedBy: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
      }
    ],
    resolutionDetails: {
      note: 'Welded and reinforced the metal leg structure. Added rubber shoes for stability.',
      resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
    }
  },
  {
    id: 'COM-1006',
    title: 'Internet Disconnection in Library',
    description: 'The entire library building has no internet connection since this morning. Both ethernet and Wi-Fi are down.',
    category: 'IT',
    priority: 'CRITICAL',
    status: 'REOPENED',
    createdBy: { name: 'Regular User', email: 'user@test.com' },
    assignedStaff: { id: 'usr-2', name: 'John Staff', email: 'staff@test.com' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    comments: [
      {
        id: 'com-3',
        sender: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        text: 'The connection drops again under heavy loads. Reopening this task to configure QoS on the core switch.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      }
    ],
    activityLog: [
      {
        id: 'act-15',
        action: 'CREATED',
        details: 'Complaint registered by Regular User',
        performedBy: { name: 'Regular User', email: 'user@test.com', role: 'USER' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString()
      },
      {
        id: 'act-16',
        action: 'RESOLVED',
        details: 'Marked resolved: ISP fiber link was down. Re-established link.',
        performedBy: { name: 'John Staff', email: 'staff@test.com', role: 'STAFF' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
      },
      {
        id: 'act-17',
        action: 'REOPENED',
        details: 'Reopened by System Admin due to intermittent drops.',
        performedBy: { name: 'System Admin', email: 'admin@test.com', role: 'ADMIN' },
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      }
    ],
    resolutionDetails: null
  }
];

const MOCK_NOTIFICATIONS = [
  { id: 'notif-1', recipientRole: 'ADMIN', text: 'New critical complaint submitted by David Smith: "Severe Water Leakage"', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString() },
  { id: 'notif-2', recipientId: 'usr-2', text: 'You have been assigned to complaint COM-1002: "Wi-Fi Access Denied on Floor 2"', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString() },
  { id: 'notif-3', recipientRole: 'ADMIN', text: 'Staff Sarah Clean marked complaint COM-1004 as RESOLVED.', read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString() },
  { id: 'notif-4', recipientId: 'usr-2', text: 'Complaint COM-1006 has been REOPENED by System Admin.', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() }
];

// Helper functions to interact with our store
const initDB = () => {
  if (!localStorage.getItem('cm_users')) {
    localStorage.setItem('cm_users', JSON.stringify(MOCK_USERS));
  }
  if (!localStorage.getItem('cm_categories')) {
    localStorage.setItem('cm_categories', JSON.stringify(MOCK_CATEGORIES));
  }
  if (!localStorage.getItem('cm_complaints')) {
    localStorage.setItem('cm_complaints', JSON.stringify(MOCK_COMPLAINTS));
  }
  if (!localStorage.getItem('cm_notifications')) {
    localStorage.setItem('cm_notifications', JSON.stringify(MOCK_NOTIFICATIONS));
  }
};

// Initialize
initDB();

const getDB = (key) => JSON.parse(localStorage.getItem(key)) || [];
const setDB = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const mockAPI = {
  // Authentication
  login: (email, password) => {
    const users = getDB('cm_users');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error('Invalid email or password');
    if (user.status !== 'ACTIVE') throw new Error('Account is deactivated. Please contact support.');
    
    // Simulate JWT token
    const token = `mock-jwt-token-for-${user.id}-${Date.now()}`;
    return { token, user };
  },

  // Users Management
  getUsers: (filters = {}) => {
    let users = getDB('cm_users');
    if (filters.role) users = users.filter(u => u.role === filters.role);
    if (filters.status) users = users.filter(u => u.status === filters.status);
    return users;
  },

  updateUserStatus: (id, status) => {
    const users = getDB('cm_users');
    const index = users.findIndex(u => u.id === id);
    if (index === -1) throw new Error('User not found');
    users[index].status = status;
    setDB('cm_users', users);
    return users[index];
  },

  getStaffMembers: () => {
    const users = getDB('cm_users');
    return users.filter(u => u.role === 'STAFF' && u.status === 'ACTIVE');
  },

  // Categories Management
  getCategories: (includeInactive = true) => {
    const categories = getDB('cm_categories');
    return includeInactive ? categories : categories.filter(c => c.status === 'ACTIVE');
  },

  createCategory: (name, description) => {
    const categories = getDB('cm_categories');
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Category already exists');
    }
    const newCategory = {
      id: `cat-${Date.now()}`,
      name,
      description,
      status: 'ACTIVE'
    };
    categories.push(newCategory);
    setDB('cm_categories', categories);
    return newCategory;
  },

  updateCategory: (id, name, description) => {
    const categories = getDB('cm_categories');
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Category not found');
    categories[index].name = name;
    categories[index].description = description;
    setDB('cm_categories', categories);
    return categories[index];
  },

  updateCategoryStatus: (id, status) => {
    const categories = getDB('cm_categories');
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Category not found');
    categories[index].status = status;
    setDB('cm_categories', categories);
    return categories[index];
  },

  // Complaints Management
  getComplaints: (params = {}) => {
    let complaints = getDB('cm_complaints');
    
    // Filtering
    if (params.category) {
      complaints = complaints.filter(c => c.category.toLowerCase() === params.category.toLowerCase());
    }
    if (params.priority) {
      complaints = complaints.filter(c => c.priority === params.priority);
    }
    if (params.status) {
      complaints = complaints.filter(c => c.status === params.status);
    }
    if (params.staffId) {
      complaints = complaints.filter(c => c.assignedStaff && c.assignedStaff.id === params.staffId);
    }
    
    // Search
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      complaints = complaints.filter(c => 
        c.id.toLowerCase().includes(searchLower) ||
        c.title.toLowerCase().includes(searchLower) ||
        c.description.toLowerCase().includes(searchLower) ||
        c.createdBy.name.toLowerCase().includes(searchLower)
      );
    }

    // Sorting
    if (params.sortBy) {
      const sortField = params.sortBy;
      const order = params.sortOrder === 'desc' ? -1 : 1;
      complaints.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        
        // Handle dates
        if (sortField === 'createdAt') {
          return (new Date(valA) - new Date(valB)) * order;
        }
        
        if (typeof valA === 'string') {
          return valA.localeCompare(valB) * order;
        }
        return (valA > valB ? 1 : -1) * order;
      });
    } else {
      // Default sort by createdAt desc
      complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Pagination
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 10;
    const totalComplaints = complaints.length;
    const totalPages = Math.ceil(totalComplaints / limit);
    const startIndex = (page - 1) * limit;
    const paginatedComplaints = complaints.slice(startIndex, startIndex + limit);

    return {
      complaints: paginatedComplaints,
      totalPages,
      totalComplaints,
      currentPage: page
    };
  },

  getComplaintById: (id) => {
    const complaints = getDB('cm_complaints');
    const complaint = complaints.find(c => c.id === id);
    if (!complaint) throw new Error('Complaint not found');
    return complaint;
  },

  assignStaff: (complaintId, staffId, actor) => {
    const complaints = getDB('cm_complaints');
    const index = complaints.findIndex(c => c.id === complaintId);
    if (index === -1) throw new Error('Complaint not found');

    const users = getDB('cm_users');
    const staff = users.find(u => u.id === staffId && u.role === 'STAFF');
    if (!staff) throw new Error('Invalid staff selected');

    const prevStaff = complaints[index].assignedStaff;
    complaints[index].assignedStaff = {
      id: staff.id,
      name: staff.name,
      email: staff.email
    };
    complaints[index].status = 'ASSIGNED';
    complaints[index].updatedAt = new Date().toISOString();

    // Log Activity
    const activityId = `act-${Date.now()}`;
    complaints[index].activityLog.push({
      id: activityId,
      action: 'ASSIGNED',
      details: `Assigned to ${staff.name} (previously: ${prevStaff ? prevStaff.name : 'None'})`,
      performedBy: { name: actor.name, email: actor.email, role: actor.role },
      createdAt: new Date().toISOString()
    });

    setDB('cm_complaints', complaints);

    // Send Notification to Staff
    const notifications = getDB('cm_notifications');
    notifications.push({
      id: `notif-${Date.now()}`,
      recipientId: staff.id,
      text: `You have been assigned to complaint ${complaintId}: "${complaints[index].title}"`,
      read: false,
      createdAt: new Date().toISOString()
    });
    setDB('cm_notifications', notifications);

    return complaints[index];
  },

  updatePriority: (complaintId, priority, actor) => {
    const complaints = getDB('cm_complaints');
    const index = complaints.findIndex(c => c.id === complaintId);
    if (index === -1) throw new Error('Complaint not found');

    const prevPriority = complaints[index].priority;
    complaints[index].priority = priority;
    complaints[index].updatedAt = new Date().toISOString();

    // Log Activity
    const activityId = `act-${Date.now()}`;
    complaints[index].activityLog.push({
      id: activityId,
      action: 'PRIORITY_CHANGED',
      details: `Priority updated from ${prevPriority} to ${priority}`,
      performedBy: { name: actor.name, email: actor.email, role: actor.role },
      createdAt: new Date().toISOString()
    });

    setDB('cm_complaints', complaints);
    return complaints[index];
  },

  updateComplaintStatus: (complaintId, status, actor, optionalNotes = '') => {
    const complaints = getDB('cm_complaints');
    const index = complaints.findIndex(c => c.id === complaintId);
    if (index === -1) throw new Error('Complaint not found');

    const prevStatus = complaints[index].status;
    complaints[index].status = status;
    complaints[index].updatedAt = new Date().toISOString();

    let details = `Status updated from ${prevStatus} to ${status}`;
    if (optionalNotes) details += `. Note: ${optionalNotes}`;

    // Action mappings
    let actionType = 'STATUS_CHANGED';
    if (status === 'IN_PROGRESS') actionType = 'WORK_STARTED';
    if (status === 'RESOLVED') actionType = 'RESOLVED';
    if (status === 'CLOSED') actionType = 'CLOSED';
    if (status === 'REOPENED') actionType = 'REOPENED';

    // Log Activity
    const activityId = `act-${Date.now()}`;
    complaints[index].activityLog.push({
      id: activityId,
      action: actionType,
      details,
      performedBy: { name: actor.name, email: actor.email, role: actor.role },
      createdAt: new Date().toISOString()
    });

    setDB('cm_complaints', complaints);

    // Send notifications based on transitions
    const notifications = getDB('cm_notifications');
    
    // Notify Creator (User)
    notifications.push({
      id: `notif-${Date.now()}-user`,
      recipientId: 'usr-5', // Hardcoded simple active user in mock for demo
      text: `Your complaint ${complaintId} has been marked as ${status}.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    // Notify Admin on Resolution
    if (status === 'RESOLVED') {
      notifications.push({
        id: `notif-${Date.now()}-admin`,
        recipientRole: 'ADMIN',
        text: `Staff ${actor.name} resolved complaint ${complaintId}: "${complaints[index].title}"`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    // Notify Staff on Reopen
    if (status === 'REOPENED' && complaints[index].assignedStaff) {
      notifications.push({
        id: `notif-${Date.now()}-staff`,
        recipientId: complaints[index].assignedStaff.id,
        text: `Complaint ${complaintId} has been REOPENED by Admin.`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    setDB('cm_notifications', notifications);
    return complaints[index];
  },

  resolveComplaint: (complaintId, resolutionNote, proofUrl, actor) => {
    const complaints = getDB('cm_complaints');
    const index = complaints.findIndex(c => c.id === complaintId);
    if (index === -1) throw new Error('Complaint not found');

    complaints[index].status = 'RESOLVED';
    complaints[index].updatedAt = new Date().toISOString();
    complaints[index].resolutionDetails = {
      note: resolutionNote,
      proofUrl: proofUrl || null,
      resolvedAt: new Date().toISOString()
    };

    // Log Activity
    const activityId = `act-${Date.now()}`;
    complaints[index].activityLog.push({
      id: activityId,
      action: 'RESOLVED',
      details: `Complaint resolved: "${resolutionNote}"`,
      performedBy: { name: actor.name, email: actor.email, role: actor.role },
      createdAt: new Date().toISOString()
    });

    setDB('cm_complaints', complaints);

    // Send notification to Admin
    const notifications = getDB('cm_notifications');
    notifications.push({
      id: `notif-${Date.now()}`,
      recipientRole: 'ADMIN',
      text: `Staff ${actor.name} has marked complaint ${complaintId} as RESOLVED.`,
      read: false,
      createdAt: new Date().toISOString()
    });
    setDB('cm_notifications', notifications);

    return complaints[index];
  },

  addComment: (complaintId, commentText, actor) => {
    const complaints = getDB('cm_complaints');
    const index = complaints.findIndex(c => c.id === complaintId);
    if (index === -1) throw new Error('Complaint not found');

    const newComment = {
      id: `com-${Date.now()}`,
      sender: {
        name: actor.name,
        email: actor.email,
        role: actor.role
      },
      text: commentText,
      createdAt: new Date().toISOString()
    };

    complaints[index].comments.push(newComment);
    complaints[index].updatedAt = new Date().toISOString();
    setDB('cm_complaints', complaints);
    return complaints[index];
  },

  // Stats for Admin Dashboard
  getAdminStats: () => {
    const complaints = getDB('cm_complaints');
    
    const stats = {
      total: complaints.length,
      pending: complaints.filter(c => c.status === 'PENDING').length,
      assigned: complaints.filter(c => c.status === 'ASSIGNED').length,
      inProgress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
      resolved: complaints.filter(c => c.status === 'RESOLVED').length,
      closed: complaints.filter(c => c.status === 'CLOSED').length,
      reopened: complaints.filter(c => c.status === 'REOPENED').length,
      critical: complaints.filter(c => c.priority === 'CRITICAL').length,
      
      // Charts data
      byCategory: {},
      byStatus: {
        PENDING: 0,
        ASSIGNED: 0,
        IN_PROGRESS: 0,
        RESOLVED: 0,
        CLOSED: 0,
        REOPENED: 0
      },
      byPriority: {
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0
      },
      overTime: []
    };

    // Calculate metrics
    complaints.forEach(c => {
      // Category
      stats.byCategory[c.category] = (stats.byCategory[c.category] || 0) + 1;
      // Status
      stats.byStatus[c.status] = (stats.byStatus[c.status] || 0) + 1;
      // Priority
      stats.byPriority[c.priority] = (stats.byPriority[c.priority] || 0) + 1;
    });

    // Format category for Recharts (array of { name, value })
    stats.byCategory = Object.keys(stats.byCategory).map(catName => ({
      name: catName,
      value: stats.byCategory[catName]
    }));

    // Format over time (last 7 days of submissions)
    const dates = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      dates[dateStr] = 0;
    }

    complaints.forEach(c => {
      const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (dates[dateStr] !== undefined) {
        dates[dateStr]++;
      }
    });

    stats.overTime = Object.keys(dates).map(dateStr => ({
      date: dateStr,
      complaints: dates[dateStr]
    }));

    return stats;
  },

  // Stats for Staff Dashboard
  getStaffStats: (staffId) => {
    const complaints = getDB('cm_complaints');
    const staffComplaints = complaints.filter(c => c.assignedStaff && c.assignedStaff.id === staffId);

    return {
      totalAssigned: staffComplaints.length,
      pendingAccept: staffComplaints.filter(c => c.status === 'ASSIGNED').length,
      inProgress: staffComplaints.filter(c => c.status === 'IN_PROGRESS').length,
      resolved: staffComplaints.filter(c => c.status === 'RESOLVED').length,
    };
  },

  // Notifications
  getNotifications: (user) => {
    const notifications = getDB('cm_notifications');
    return notifications.filter(n => 
      (n.recipientId && n.recipientId === user.id) ||
      (n.recipientRole && n.recipientRole === user.role)
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  markNotificationRead: (id) => {
    const notifications = getDB('cm_notifications');
    const index = notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications[index].read = true;
      setDB('cm_notifications', notifications);
    }
    return notifications;
  }
};
