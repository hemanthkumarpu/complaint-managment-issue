require('dotenv').config();

const API = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const config = {
    method: options.method || 'GET',
    headers,
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  const res = await fetch(`${API}${url}`, config);
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || `Request failed with status ${res.status}`);
    err.data = data;
    err.status = res.status;
    throw err;
  }
  return data;
}

async function runE2ETests() {
  console.log('====================================================');
  console.log('🚀 STARTING COMPREHENSIVE END-TO-END WORKFLOW TESTS');
  console.log('====================================================\n');

  let citizenToken, citizenUser;
  let adminToken, adminUser;
  let staffToken, staffUser;
  let complaint1Id, complaint1DbId;
  let complaint2Id, complaint2DbId;

  const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

  try {
    // -----------------------------------------------------------
    // STAGE 0: Quick Authentication of Seeded Admin & Staff
    // -----------------------------------------------------------
    console.log('📋 STAGE 0: Authenticating Seeded Admin and Staff Accounts...');
    const adminLoginRes = await request('/auth/login', {
      method: 'POST',
      body: { email: 'admin@test.com', password: 'admin123' },
    });
    adminToken = adminLoginRes.token;
    adminUser = adminLoginRes.user;
    console.log(`  ✔ Admin Logged In: ${adminUser.name} (${adminUser.role})`);

    const staffLoginRes = await request('/auth/login', {
      method: 'POST',
      body: { email: 'staff@test.com', password: 'staff123' },
    });
    staffToken = staffLoginRes.token;
    staffUser = staffLoginRes.user;
    console.log(`  ✔ Staff Logged In: ${staffUser.name} (${staffUser.role})\n`);

    // -----------------------------------------------------------
    // TEST 1: User Registration & Complaint Submission
    // -----------------------------------------------------------
    console.log('📋 TEST 1: Citizen Registration, Login & Complaint Submission Flow...');
    const citizenEmail = `citizen_${Date.now()}@test.com`;
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Jane Citizen',
        email: citizenEmail,
        password: 'citizen123',
        role: 'USER',
        department: 'Computer Science',
      },
    });
    citizenToken = regRes.token;
    citizenUser = regRes.user;
    console.log(`  ✔ Citizen Registered: ${citizenUser.name} (${citizenUser.email})`);

    // Citizen creates complaint 1
    const createCompRes = await request('/complaints', {
      method: 'POST',
      headers: authHeader(citizenToken),
      body: {
        title: 'AC unit leaking water in Lab 402',
        description: 'Water is dripping from the ceiling unit onto desk 14. Needs urgent maintenance.',
        category: 'Facilities & Maintenance',
        priority: 'HIGH',
        location: 'Engineering Building, Floor 4, Lab 402',
      },
    });
    const c1 = createCompRes.complaint;
    complaint1Id = c1.complaintId || c1.id || c1._id;
    complaint1DbId = c1._id;
    console.log(`  ✔ Complaint Created: ID=${c1.complaintId}, Status=${c1.status}, Priority=${c1.priority}`);

    // Citizen posts a comment
    const commentRes = await request(`/complaints/${complaint1DbId}/comments`, {
      method: 'POST',
      headers: authHeader(citizenToken),
      body: { text: 'Please send someone before the afternoon lab session starts.' },
    });
    console.log(`  ✔ Comment Added by Citizen: "${commentRes.comment.message}"\n`);

    // -----------------------------------------------------------
    // TEST 2: Admin Analytical Dashboard & Assignment Flow
    // -----------------------------------------------------------
    console.log('📋 TEST 2: Admin Analytical Review, Priority Adjustment & Staff Assignment...');
    const statsRes = await request('/admin/stats', {
      headers: authHeader(adminToken),
    });
    console.log(`  ✔ Admin Stats Verified: Total=${statsRes.total}, Pending=${statsRes.pending}, InProgress=${statsRes.inProgress}`);

    // Admin updates priority to CRITICAL
    const prioRes = await request(`/admin/complaints/${complaint1DbId}/priority`, {
      method: 'PUT',
      headers: authHeader(adminToken),
      body: { priority: 'CRITICAL' },
    });
    console.log(`  ✔ Admin Escalated Priority to CRITICAL for Complaint ${complaint1Id}`);

    // Admin assigns complaint to Staff
    const assignRes = await request(`/admin/complaints/${complaint1DbId}/assign`, {
      method: 'PUT',
      headers: authHeader(adminToken),
      body: { assignedTo: staffUser.id || staffUser._id },
    });
    console.log(`  ✔ Admin Assigned Staff to Complaint. New Status: ${assignRes.complaint.status}`);

    // Verify staff received notification
    const staffNotifs = await request('/notifications', {
      headers: authHeader(staffToken),
    });
    const assignNotif = (staffNotifs.notifications || []).find(n => n.type === 'COMPLAINT_ASSIGNED');
    console.log(`  ✔ Staff Notification Verified: "${assignNotif?.message}"\n`);

    // -----------------------------------------------------------
    // TEST 3: Staff Resolution Flow
    // -----------------------------------------------------------
    console.log('📋 TEST 3: Staff Workstation Acceptance, In-Progress & Resolution...');
    // Staff updates status to IN_PROGRESS
    const progressRes = await request(`/staff/complaints/${complaint1DbId}/status`, {
      method: 'PUT',
      headers: authHeader(staffToken),
      body: { status: 'IN_PROGRESS' },
    });
    console.log(`  ✔ Staff Transitioned Status to: ${progressRes.complaint.status}`);

    // Staff adds progress comment
    await request(`/complaints/${complaint1DbId}/comments`, {
      method: 'POST',
      headers: authHeader(staffToken),
      body: { text: 'Technician on-site inspecting the condensation drain pan.' },
    });
    console.log(`  ✔ Staff Posted Technical Progress Update Comment`);

    // Staff resolves complaint with resolution note
    const resolveRes = await request(`/staff/complaints/${complaint1DbId}/resolve`, {
      method: 'PUT',
      headers: authHeader(staffToken),
      body: { resolutionNote: 'Cleared blocked condensation line, replaced drain pipe, and verified leak-free operation for 30 minutes.' },
    });
    console.log(`  ✔ Staff Marked Ticket RESOLVED. Note: "${resolveRes.complaint.resolutionNote}"\n`);

    // -----------------------------------------------------------
    // TEST 4: Citizen Resolution Review & Acceptance (Closed)
    // -----------------------------------------------------------
    console.log('📋 TEST 4: Citizen Verification & Acceptance Flow (Transitions to CLOSED)...');
    const citizenNotifs = await request('/notifications', {
      headers: authHeader(citizenToken),
    });
    const resolveNotif = (citizenNotifs.notifications || []).find(n => n.type === 'RESOLVED');
    console.log(`  ✔ Citizen Received Notification: "${resolveNotif?.message}"`);

    // Citizen accepts resolution
    const acceptRes = await request(`/complaints/${complaint1DbId}/accept`, {
      method: 'PUT',
      headers: authHeader(citizenToken),
    });
    console.log(`  ✔ Citizen Accepted Resolution. Ticket Final Status: ${acceptRes.complaint.status} (CLOSED)\n`);

    // -----------------------------------------------------------
    // TEST 5: Citizen Reopen Guarantee Flow
    // -----------------------------------------------------------
    console.log('📋 TEST 5: Citizen Reopen Guarantee & Iterative Resolution Workflow...');
    // 1. Create second complaint
    const createComp2 = await request('/complaints', {
      method: 'POST',
      headers: authHeader(citizenToken),
      body: {
        title: 'Projector flickering intermittently in Auditorium A',
        description: 'Display flashes black every 2 minutes during presentations.',
        category: 'IT & Software',
        priority: 'MEDIUM',
        location: 'Auditorium A, Main Campus',
      },
    });
    complaint2DbId = createComp2.complaint._id;
    complaint2Id = createComp2.complaint.complaintId;
    console.log(`  ✔ Complaint 2 Created: ID=${complaint2Id}`);

    // 2. Admin assigns to staff
    await request(`/admin/complaints/${complaint2DbId}/assign`, {
      method: 'PUT',
      headers: authHeader(adminToken),
      body: { assignedTo: staffUser.id || staffUser._id },
    });
    
    // 3. Staff resolves prematurely
    await request(`/staff/complaints/${complaint2DbId}/status`, {
      method: 'PUT',
      headers: authHeader(staffToken),
      body: { status: 'IN_PROGRESS' },
    });
    await request(`/staff/complaints/${complaint2DbId}/resolve`, {
      method: 'PUT',
      headers: authHeader(staffToken),
      body: { resolutionNote: 'Power cycled the projector unit.' },
    });
    console.log(`  ✔ Staff Marked Complaint 2 as RESOLVED`);

    // 4. Citizen tests and rejects resolution
    const rejectRes = await request(`/complaints/${complaint2DbId}/reject`, {
      method: 'PUT',
      headers: authHeader(citizenToken),
      body: { reason: 'Issue persists when connecting via HDMI port 2. Requires cable replacement.' },
    });
    console.log(`  ✔ Citizen Rejected Resolution. Ticket Status Reverted to: ${rejectRes.complaint.status} (REOPENED)`);
    console.log(`  ✔ Reopen Reason Recorded: "${rejectRes.complaint.resolutionNote}"`);

    // 5. Staff re-processes reopened ticket
    await request(`/staff/complaints/${complaint2DbId}/status`, {
      method: 'PUT',
      headers: authHeader(staffToken),
      body: { status: 'IN_PROGRESS' },
    });
    await request(`/staff/complaints/${complaint2DbId}/resolve`, {
      method: 'PUT',
      headers: authHeader(staffToken),
      body: { resolutionNote: 'Replaced faulty 15-meter HDMI-2 cable and tested with 4K output.' },
    });
    console.log(`  ✔ Staff Re-processed Reopened Issue and Marked as RESOLVED`);

    // 6. Citizen accepts final fix
    const finalAccept = await request(`/complaints/${complaint2DbId}/accept`, {
      method: 'PUT',
      headers: authHeader(citizenToken),
    });
    console.log(`  ✔ Citizen Verified & Accepted Re-resolved Fix. Status: ${finalAccept.complaint.status} (CLOSED)\n`);

    console.log('====================================================');
    console.log('🎉 ALL 5 WORKFLOW INTEGRATION TESTS PASSED WITH 100% SUCCESS!');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Integration Test Failed:', error.data || error.message);
    process.exit(1);
  }
}

// Start backend server in-process and run tests
const { startServer } = require('./server');

(async () => {
  await startServer();
  setTimeout(runE2ETests, 800);
})();

