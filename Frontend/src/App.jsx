import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, ProtectedRoute, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import UserPlaceholder from './pages/UserPlaceholder';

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
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  if (user.role === 'STAFF') {
    return <Navigate to="/staff/dashboard" replace />;
  }
  
  return <Navigate to="/user/placeholder" replace />;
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

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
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

          {/* User Routes Placeholder (to prevent overwriting Teammate 2's future pages) */}
          <Route path="/user/placeholder" element={
            <ProtectedRoute allowedRoles={['USER']}>
              <UserPlaceholder />
            </ProtectedRoute>
          } />

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
