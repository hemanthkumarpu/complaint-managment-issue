// LocalStorage Mock Database for offline/fallback testing

const KEYS = {
  USERS: 'cm_mock_users',
  COMPLAINTS: 'cm_mock_complaints',
  CURRENT_USER: 'cm_mock_current_user',
};

// Initial Seed Data
const defaultUsers = [
  {
    id: 'usr-1',
    name: 'Alex Student',
    email: 'student@college.edu',
    password: 'password123',
    role: 'user',
    createdAt: new Date('2026-08-01T10:00:00Z').toISOString()
  },
  {
    id: 'usr-2',
    name: 'Officer Davis',
    email: 'staff@college.edu',
    password: 'password123',
    role: 'staff',
    createdAt: new Date('2026-08-01T10:00:00Z').toISOString()
  }
];

const defaultComplaints = [
  {
    id: 'COM-1001',
    title: 'Broken Classroom Projector in Room 402',
    description: 'The overhead projector in classroom 402 has a completely burnt-out bulb. We cannot display lecture slides, which is disrupting our daily classes.',
    category: 'Infrastructure',
    location: 'Block B, Room 402',
    priority: 'MEDIUM',
    status: 'PENDING',
    createdAt: new Date('2026-08-10T09:30:00Z').toISOString(),
    userId: 'student@college.edu',
    userName: 'Alex Student',
    assignedStaff: null,
    resolutionNote: null,
    logs: [
      {
        id: 'log-1',
        date: new Date('2026-08-10T09:30:00Z').toISOString(),
        action: 'Complaint Created',
        actor: 'Alex Student'
      }
    ],
    comments: [],
    attachments: []
  },
  {
    id: 'COM-1002',
    title: 'Server Outage in Computer Science Lab 2',
    description: 'The central Linux server hosting our student compilers is down. No one can compile their C++ or Java projects for the upcoming submissions.',
    category: 'IT Services',
    location: 'CS Building, 2nd Floor Lab',
    priority: 'URGENT',
    status: 'IN_PROGRESS',
    createdAt: new Date('2026-08-11T08:15:00Z').toISOString(),
    userId: 'student@college.edu',
    userName: 'Alex Student',
    assignedStaff: {
      name: 'Officer Davis',
      email: 'staff@college.edu'
    },
    resolutionNote: null,
    logs: [
      {
        id: 'log-2a',
        date: new Date('2026-08-11T08:15:00Z').toISOString(),
        action: 'Complaint Submitted',
        actor: 'Alex Student'
      },
      {
        id: 'log-2b',
        date: new Date('2026-08-11T09:00:00Z').toISOString(),
        action: 'Complaint Assigned to Officer Davis',
        actor: 'System'
      },
      {
        id: 'log-2c',
        date: new Date('2026-08-11T10:00:00Z').toISOString(),
        action: 'Investigation In Progress',
        actor: 'Officer Davis'
      }
    ],
    comments: [
      {
        id: 'c-1',
        date: new Date('2026-08-11T10:05:00Z').toISOString(),
        senderName: 'Officer Davis',
        senderEmail: 'staff@college.edu',
        text: 'I have rebooted the rack switch, but the disk array is still showing SMART errors. Running diagnosis tools now.'
      }
    ],
    attachments: []
  },
  {
    id: 'COM-1003',
    title: 'Leaking Water Pipe in Hostel Lobby',
    description: 'Water is continuously dripping from the ceiling right next to the main hostel entrance, creating a major slip hazard. Needs immediate plumbing attention.',
    category: 'Maintenance',
    location: 'Girls Hostel Main Entrance Lobby',
    priority: 'HIGH',
    status: 'RESOLVED',
    createdAt: new Date('2026-08-09T14:20:00Z').toISOString(),
    userId: 'student@college.edu',
    userName: 'Alex Student',
    assignedStaff: {
      name: 'Officer Davis',
      email: 'staff@college.edu'
    },
    resolutionNote: 'Replaced the damaged elbow joint in the copper water supply line. Verified water pressure and dried the ceiling panel.',
    logs: [
      {
        id: 'log-3a',
        date: new Date('2026-08-09T14:20:00Z').toISOString(),
        action: 'Complaint Submitted',
        actor: 'Alex Student'
      },
      {
        id: 'log-3b',
        date: new Date('2026-08-09T15:00:00Z').toISOString(),
        action: 'Assigned to Staff',
        actor: 'System'
      },
      {
        id: 'log-3c',
        date: new Date('2026-08-09T16:00:00Z').toISOString(),
        action: 'Status updated to In Progress',
        actor: 'Officer Davis'
      },
      {
        id: 'log-3d',
        date: new Date('2026-08-10T11:00:00Z').toISOString(),
        action: 'Issue Resolved: Repair Completed',
        actor: 'Officer Davis'
      }
    ],
    comments: [
      {
        id: 'c-2',
        date: new Date('2026-08-10T11:00:00Z').toISOString(),
        senderName: 'Officer Davis',
        senderEmail: 'staff@college.edu',
        text: 'The plumber has finished replacing the joint. The drip has stopped. Please verify.'
      }
    ],
    attachments: []
  }
];

export const initDb = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(defaultUsers));
  }
  if (!localStorage.getItem(KEYS.COMPLAINTS)) {
    localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(defaultComplaints));
  }
};

export const getUsers = () => {
  initDb();
  return JSON.parse(localStorage.getItem(KEYS.USERS));
};

export const getComplaints = () => {
  initDb();
  return JSON.parse(localStorage.getItem(KEYS.COMPLAINTS));
};

export const saveUsers = (users) => {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
};

export const saveComplaints = (complaints) => {
  localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(complaints));
};

// Generate next Complaint ID e.g., COM-1004
export const generateId = () => {
  const complaints = getComplaints();
  if (complaints.length === 0) return 'COM-1001';
  
  const ids = complaints.map(c => {
    const num = parseInt(c.id.split('-')[1]);
    return isNaN(num) ? 1000 : num;
  });
  const max = Math.max(...ids);
  return `COM-${max + 1}`;
};
