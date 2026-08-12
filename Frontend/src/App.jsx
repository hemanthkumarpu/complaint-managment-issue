import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, ProtectedRoute, useAuth } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import UserPlaceholder from './pages/UserPlaceholder';
import Dashboard from './pages/Dashboard';
import MyComplaints from './pages/MyComplaints';
import CreateComplaint from './pages/CreateComplaint';
import ComplaintDetails from './pages/ComplaintDetails';

// Admin Pages
import AdminDashboard from './admin/AdminDashboard';
import AdminComplaints from './admin/AdminComplaints';
import AdminComplaintDetails from './admin/AdminComplaintDetails';
import AdminUsers from './admin/AdminUsers';
import AdminCategories from './admin/AdminCategories';

// Staff Pages
import StaffDashboard from './staff/StaffDashboard';
import StaffComplaints from './staff/StaffComplaints';
import StaffComplaintDetails from './staff/StaffComplaintDetails';

// Root level redirect based on login status and role
const RootRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  const role = String(user?.role || '').toUpperCase();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  if (role === 'STAFF') {
    return <Navigate to="/staff/dashboard" replace />;
  }
  
  return <Navigate to="/dashboard" replace />;
};

// Layout Shell for Admin Routes
const AdminLayout = () => {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="flex h-screen w-screen overflow-hidden bg-[#05060e]">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-[#05060e]">
            <Outlet />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

// Layout Shell for Staff Routes
const StaffLayout = () => {
  return (
    <ProtectedRoute allowedRoles={['STAFF']}>
      <div className="flex h-screen w-screen overflow-hidden bg-[#05060e]">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-[#05060e]">
            <Outlet />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

const UserLayout = () => {
  return (
    <ProtectedRoute allowedRoles={['USER']}>
      <div className="flex h-screen w-screen overflow-hidden bg-[#05060e]">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-[#05060e]">
            <Outlet />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

function App() {
  return (
    <AuthProvider>
      <ComplaintProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Root Redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="complaints" element={<AdminComplaints />} />
            <Route path="complaints/:id" element={<AdminComplaintDetails />} />
            <Route path="users" element={<AdminUsers defaultRole="USER" />} />
            <Route path="staff" element={<AdminUsers defaultRole="STAFF" />} />
            <Route path="categories" element={<AdminCategories />} />
          </Route>

          {/* Staff Routes */}
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="complaints" element={<StaffComplaints />} />
            <Route path="complaints/:id" element={<StaffComplaintDetails />} />
          </Route>

          {/* User Dashboard Routes */}
          <Route path="/dashboard" element={<UserLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="my-complaints" element={<MyComplaints />} />
            <Route path="complaints/create" element={<CreateComplaint />} />
            <Route path="complaints/:id" element={<ComplaintDetails />} />
          </Route>

          <Route
            path="/my-complaints"
            element={
              <ProtectedRoute allowedRoles={['USER']}>
                <MyComplaints />
              </ProtectedRoute>
            }
          />

          <Route
            path="/complaints/create"
            element={
              <ProtectedRoute allowedRoles={['USER']}>
                <CreateComplaint />
              </ProtectedRoute>
            }
          />

          <Route
            path="/complaints/:id"
            element={
              <ProtectedRoute allowedRoles={['USER']}>
                <ComplaintDetails />
              </ProtectedRoute>
            }
          />

          {/* User placeholder kept for compatibility but no longer used */}
          <Route
            path="/user/placeholder"
            element={
              <ProtectedRoute allowedRoles={['USER']}>
                <UserPlaceholder />
              </ProtectedRoute>
            }
          />

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ComplaintProvider>
    </AuthProvider>
  );
}

export default App;
