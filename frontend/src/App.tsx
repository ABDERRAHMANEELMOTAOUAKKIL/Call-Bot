// In your main App.js or similar file
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import React, { useState } from 'react';
import Login from './pages/Authentication/Login';
import Register from './pages/Authentication/Register';
import ForgotPassword from './pages/Authentication/ForgetPassword';
import Dashboard from './pages/Dashboard';
import Logout from './pages/Authentication/Logout';
import Home from './pages/home';
import MainLayout from './pages/components/MainLayout'; 
import Clients from './pages/Clients';
// import AdminRoute from './pages/components/AdminRoute'; 
import Notification from './pages/components/Notification'; 
import Profile from './Pages/Profile'; 
import PrivateRoute from './Pages/components/PrivateRoute';
import CallsPage from './pages/CallsPage';
import CallHistory from './pages/CallHistory';
type NotificationType = {
  message: string;
  type: string;
};

export default function App() {
  const [notification, setNotification] = useState<NotificationType | null>(null);

  return (
    <Router>
           {/* Global notification */}
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setNotification={setNotification}/>} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/logout" element={<Logout />} />
        {/* Main layout for protected routes */}
         {/* Admin-only routes */}
         <Route path="/" element={
          // <AdminRoute>
            <MainLayout />
          // </AdminRoute>
          }>
        <Route
                path="/dashboard"
                element={
                  <PrivateRoute
                    element={<Dashboard />}
                    roles={['admin']}

                  />
                }
              />
          <Route
              path="/clients"
              element={
                <PrivateRoute
                  element={<Clients />}
                  roles={['admin']}

                />
              }
            />

          <Route
              path="/calls"
              element={
                <PrivateRoute
                  element={<CallsPage />}
                  roles={['client']}

                />
              }
            />
                <Route
              path="/call_history"
              element={
                <PrivateRoute
                  element={<CallHistory />}
                  roles={['client']}

                />
              }
            />

      <Route path ="profile" element={<Profile setNotification={setNotification} />} />
        </Route>

        
        {/* Protected route (example) */}
        
        {/* Optional: 404 page */}
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
}