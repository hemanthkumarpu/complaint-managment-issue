import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, ProtectedRoute, useAuth } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Public & Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

// User Pages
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

  return <Navigate to="/user/dashboard" replace />;
};

// Layout Shell for Admin Routes
const AdminLayout = () => {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 font-sans smooth-transition">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#0b0f19] p-4 md:p-6 lg:p-8 smooth-transition">
            <div className="max-w-7xl mx-auto space-y-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

// Layout Shell for Staff Routes
const StaffLayout = () => {
  return (
    <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 font-sans smooth-transition">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#0b0f19] p-4 md:p-6 lg:p-8 smooth-transition">
            <div className="max-w-7xl mx-auto space-y-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

// Layout Shell for User Routes
const UserLayout = () => {
  return (
    <ProtectedRoute allowedRoles={['USER', 'STAFF', 'ADMIN']}>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 font-sans smooth-transition">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#0b0f19] p-4 md:p-6 lg:p-8 smooth-transition">
            <div className="max-w-7xl mx-auto space-y-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ComplaintProvider>
          <Routes>
            {/* Public Authentication Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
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

            {/* Standard User Routes (/user/...) */}
            <Route path="/user" element={<UserLayout />}>
              <Route index element={<Navigate to="/user/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="complaints" element={<MyComplaints />} />
              <Route path="create-complaint" element={<CreateComplaint />} />
              <Route path="complaints/:id" element={<ComplaintDetails />} />
            </Route>

            {/* User Route Aliases (/dashboard, /my-complaints, /complaints/create, /complaints/:id) */}
            <Route path="/" element={<UserLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="my-complaints" element={<MyComplaints />} />
              <Route path="complaints/create" element={<CreateComplaint />} />
              <Route path="complaints/:id" element={<ComplaintDetails />} />
            </Route>

            {/* Fallback 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ComplaintProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
