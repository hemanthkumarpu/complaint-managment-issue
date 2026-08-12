import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <AuthProvider>
      <ComplaintProvider>
        <AppRoutes />
      </ComplaintProvider>
    </AuthProvider>
  );
}

export default App;
